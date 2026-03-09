const mongoose = require("mongoose");

const User = require("../models/User");
const Prescription = require("../models/Prescription");
const PharmacyInventory = require("../models/PharmacyInventory");
const PharmacyResponse = require("../models/PharmacyResponse");
const Notification = require("../models/Notification");
const Order = require("../models/Order");
const Medicine = require("../models/Medicine");
const seedInventory = require("../seed/pharmacyInventorySeed");
const { notifyUser } = require("../utils/notificationService");

function normalizeMedicineName(value) {
  return String(value || "").trim().toLowerCase();
}

function getDetectedMedicineNames(prescription) {
  const structured = (prescription.medicines || [])
    .map((item) => normalizeMedicineName(item.name))
    .filter(Boolean);
  if (structured.length > 0) {
    return [...new Set(structured)];
  }

  const direct = (prescription.detectedMedicines || []).map(normalizeMedicineName).filter(Boolean);
  if (direct.length > 0) {
    return [...new Set(direct)];
  }

  const ai = (prescription.aiAnalysis?.matchedMedicines || [])
    .map((item) => normalizeMedicineName(item.name))
    .filter(Boolean);
  return [...new Set(ai)];
}

function getPrescriptionMedicineItems(prescription) {
  if (Array.isArray(prescription.medicines) && prescription.medicines.length > 0) {
    return prescription.medicines.map((item) => ({
      name: normalizeMedicineName(item.name),
      dosage: String(item.dosage || "").trim().toLowerCase(),
      quantity: Number(item.quantity || 1) || 1
    }));
  }

  return (prescription.detectedMedicines || []).map((name) => ({
    name: normalizeMedicineName(name),
    dosage: "",
    quantity: 1
  }));
}

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
}

function buildMedicineKey(name, dosage = "") {
  return `${normalizeMedicineName(name)}|${String(dosage || "").trim().toLowerCase()}`;
}

async function ensureInventorySeeded(pharmacyId) {
  const [medicineCount, pharmacyInventory] = await Promise.all([
    Medicine.countDocuments({ pharmacyId }),
    PharmacyInventory.findOne({ pharmacyId })
  ]);

  const hasInventory =
    medicineCount > 0 ||
    (pharmacyInventory && Array.isArray(pharmacyInventory.medicines) && pharmacyInventory.medicines.length > 0);

  if (!hasInventory) {
    await seedInventory(pharmacyId);
  }
}

exports.upsertInventory = async (req, res) => {
  try {
    const { medicines } = req.body;
    const pharmacyId = req.user.id;

    if (!Array.isArray(medicines)) {
      return res.status(400).json({ message: "medicines[] is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(pharmacyId)) {
      return res.status(400).json({ message: "Invalid pharmacyId" });
    }

    const normalizedMedicines = medicines
      .map((item) => ({
        name: normalizeMedicineName(item.name),
        quantity: Number(item.quantity || 0),
        price: Number(item.price || 0)
      }))
      .filter((item) => item.name);

    const inventory = await PharmacyInventory.findOneAndUpdate(
      { pharmacyId },
      {
        pharmacyId,
        medicines: normalizedMedicines,
        updatedAt: new Date()
      },
      { upsert: true, new: true }
    );

    res.json({ message: "Inventory updated", inventory });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.matchPharmacies = async (req, res) => {
  try {
    const { prescriptionId } = req.params;
    const patientLat = req.query.patientLat !== undefined ? Number(req.query.patientLat) : null;
    const patientLng = req.query.patientLng !== undefined ? Number(req.query.patientLng) : null;

    if (!mongoose.Types.ObjectId.isValid(prescriptionId)) {
      return res.status(400).json({ message: "Invalid prescriptionId" });
    }

    const prescription = await Prescription.findById(prescriptionId);
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    if (req.user.role === "patient" && String(prescription.userId) !== String(req.user.id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (
      req.user.role === "pharmacy" &&
      !(prescription.sentToPharmacies || []).some((id) => String(id) === String(req.user.id))
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const detected = getDetectedMedicineNames(prescription);
    if (detected.length === 0) {
      return res.json([]);
    }

    const activePharmacies = await User.find(
      { role: "pharmacy", status: "active" },
      { name: 1, address: 1, location: 1 }
    );

    if (activePharmacies.length === 0) {
      return res.json([]);
    }

    const activeIds = activePharmacies.map((pharmacy) => pharmacy._id);
    const inventories = await PharmacyInventory.find({ pharmacyId: { $in: activeIds } });
    const medicineDocs = await Medicine.find({ pharmacyId: { $in: activeIds } });
    const pharmacyById = new Map(activePharmacies.map((p) => [String(p._id), p]));
    const medicineByPharmacy = new Map();
    for (const med of medicineDocs) {
      const key = String(med.pharmacyId);
      if (!medicineByPharmacy.has(key)) {
        medicineByPharmacy.set(key, []);
      }
      medicineByPharmacy.get(key).push(med);
    }
    const prescribedItems = getPrescriptionMedicineItems(prescription);

    const matched = [];

    for (const inventory of inventories) {
      const pharmacy = pharmacyById.get(String(inventory.pharmacyId));
      if (!pharmacy) {
        continue;
      }

      const availableMedicines = (inventory.medicines || [])
        .filter((item) => item.quantity > 0 && detected.includes(normalizeMedicineName(item.name)))
        .map((item) => item.name);

      const medicinesFromModel = medicineByPharmacy.get(String(inventory.pharmacyId)) || [];
      for (const med of medicinesFromModel) {
        if (Number(med.stock || 0) <= 0) {
          continue;
        }
        if (!detected.includes(normalizeMedicineName(med.name))) {
          continue;
        }
        if (!availableMedicines.includes(med.name)) {
          availableMedicines.push(med.name);
        }
      }

      if (availableMedicines.length === 0) {
        continue;
      }

      let suggestedTotalPrice = 0;
      for (const item of prescribedItems) {
        const exact = medicinesFromModel.find(
          (med) =>
            normalizeMedicineName(med.name) === item.name &&
            String(med.dosage || "").trim().toLowerCase() === item.dosage &&
            Number(med.stock || 0) > 0
        );
        const fallback = medicinesFromModel.find(
          (med) => normalizeMedicineName(med.name) === item.name && Number(med.stock || 0) > 0
        );
        const chosen = exact || fallback;
        if (chosen) {
          suggestedTotalPrice += Number(chosen.price || 0) * Number(item.quantity || 1);
        }
      }

      let distance = null;
      if (
        Number.isFinite(patientLat) &&
        Number.isFinite(patientLng) &&
        Number.isFinite(pharmacy.location?.lat) &&
        Number.isFinite(pharmacy.location?.lng)
      ) {
        distance = Number(haversineKm(patientLat, patientLng, pharmacy.location.lat, pharmacy.location.lng).toFixed(2));
      }

      matched.push({
        pharmacyId: pharmacy._id,
        pharmacy: pharmacy.name,
        address: pharmacy.address || "",
        distance_km: distance,
        available_medicines: availableMedicines,
        matched_count: availableMedicines.length,
        suggested_total_price: Number(suggestedTotalPrice.toFixed(2))
      });
    }

    matched.sort((a, b) => {
      if (b.matched_count !== a.matched_count) {
        return b.matched_count - a.matched_count;
      }
      if (a.distance_km === null && b.distance_km === null) {
        return 0;
      }
      if (a.distance_km === null) {
        return 1;
      }
      if (b.distance_km === null) {
        return -1;
      }
      return a.distance_km - b.distance_km;
    });

    res.json(matched);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getManualPrescriptions = async (req, res) => {
  try {
    const pharmacyId = req.user.id;
    await ensureInventorySeeded(pharmacyId);
    const pharmacyMedicines = await Medicine.find({ pharmacyId });
    const priceMap = new Map();
    for (const med of pharmacyMedicines) {
      priceMap.set(buildMedicineKey(med.name, med.dosage), {
        name: med.name,
        dosage: med.dosage || "",
        price: Number(med.price || 0),
        stock: Number(med.stock || 0)
      });
      priceMap.set(buildMedicineKey(med.name, ""), {
        name: med.name,
        dosage: med.dosage || "",
        price: Number(med.price || 0),
        stock: Number(med.stock || 0)
      });
    }

    const prescriptions = await Prescription.find({
      status: { $in: ["manual_review", "sent_to_pharmacies"] },
      sentToPharmacies: pharmacyId
    })
      .sort({ createdAt: -1 })
      .select("userId file fileUrl notes status medicines createdAt aiAnalysis.ocrText");
    const enhanced = prescriptions.map((item) => {
      const medicines = Array.isArray(item.medicines) ? item.medicines : [];
      let suggestedTotalPrice = 0;
      const suggestedAvailableMedicines = [];

      for (const med of medicines) {
        const match = priceMap.get(buildMedicineKey(med.name, med.dosage)) || priceMap.get(buildMedicineKey(med.name, ""));
        if (!match || match.stock <= 0) {
          continue;
        }
        const quantity = Number(med.quantity || 1) || 1;
        suggestedTotalPrice += Number(match.price || 0) * quantity;
        suggestedAvailableMedicines.push(med.name);
      }

      return {
        ...item.toObject(),
        suggestedTotalPrice: Number(suggestedTotalPrice.toFixed(2)),
        suggestedAvailableMedicines
      };
    });

    res.json(enhanced);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.respondManualPrescription = async (req, res) => {
  try {
    const {
      prescriptionId,
      availableMedicines,
      unavailableMedicines,
      billItems,
      price,
      deliveryTime,
      notes
    } = req.body;
    const pharmacyId = req.user.id;

    if (
      !mongoose.Types.ObjectId.isValid(prescriptionId) ||
      !mongoose.Types.ObjectId.isValid(pharmacyId)
    ) {
      return res.status(400).json({ message: "Valid prescriptionId and pharmacyId are required" });
    }

    if (!Array.isArray(availableMedicines) || availableMedicines.length === 0) {
      return res.status(400).json({ message: "availableMedicines[] is required" });
    }

    const normalizedUnavailable = Array.isArray(unavailableMedicines)
      ? [...new Set(unavailableMedicines.map((item) => String(item || "").trim()).filter(Boolean))]
      : [];

    const prescription = await Prescription.findById(prescriptionId);
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    const isPharmacyAssigned = (prescription.sentToPharmacies || []).some(
      (id) => String(id) === String(pharmacyId)
    );
    if (!isPharmacyAssigned) {
      return res.status(403).json({ message: "This prescription was not assigned to this pharmacy" });
    }

    const normalizedBillItems = Array.isArray(billItems)
      ? billItems
          .map((item) => ({
            name: String(item?.name || "").trim(),
            dosage: String(item?.dosage || "").trim(),
            quantity: Number(item?.quantity || 0),
            unitPrice: Number(item?.unitPrice || 0),
            linePrice: Number(item?.linePrice || 0)
          }))
          .filter((item) => item.name && item.quantity > 0)
      : [];

    const response = await PharmacyResponse.findOneAndUpdate(
      { prescriptionId, pharmacyId },
      {
        prescriptionId,
        pharmacyId,
        availableMedicines,
        unavailableMedicines: normalizedUnavailable,
        billItems: normalizedBillItems,
        price: Number(price || 0),
        deliveryTime: deliveryTime || "",
        notes: notes || "",
        createdAt: new Date()
      },
      { upsert: true, new: true }
    );

    await Notification.updateMany(
      {
        userId: pharmacyId,
        type: "manual_review_request",
        "meta.prescriptionId": String(prescriptionId)
      },
      {
        $set: {
          actionLabel: "",
          actionPath: "",
          read: true,
          "meta.reviewed": true
        }
      }
    );

    prescription.status = "pharmacy_responded";
    await prescription.save();
    await notifyUser(req, prescription.userId, "A pharmacy has sent an offer for your prescription.", {
      type: "pharmacy_offer",
      actionLabel: "Accept Offer",
      actionPath: `/prescription/${prescription._id}`,
      meta: {
        prescriptionId: String(prescription._id),
        pharmacyId: String(pharmacyId)
      }
    });
    await notifyUser(req, pharmacyId, "Your pharmacy offer was submitted successfully.");

    const io = req.app.get("io");
    const prescriptionPayload = {
      prescriptionId: String(prescription._id),
      status: prescription.status
    };
    io.to(`prescription:${prescription._id}`).emit("prescription-update", prescriptionPayload);
    io.emit("prescription-update", prescriptionPayload);

    const offerPayload = {
      prescriptionId: String(prescription._id),
      pharmacyId: String(pharmacyId),
      price: Number(price || 0),
      availableMedicines
    };
    io.to(`prescription:${prescription._id}`).emit("new-offer", offerPayload);
    io.emit("new-offer", offerPayload);

    res.json({ message: "Pharmacy response submitted", response });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.reportFakePrescription = async (req, res) => {
  try {
    const pharmacyId = req.user.id;
    const { prescriptionId, reason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(pharmacyId) || !mongoose.Types.ObjectId.isValid(prescriptionId)) {
      return res.status(400).json({ message: "Valid prescriptionId is required" });
    }

    const prescription = await Prescription.findById(prescriptionId);
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    const isPharmacyAssigned = (prescription.sentToPharmacies || []).some(
      (id) => String(id) === String(pharmacyId)
    );
    if (!isPharmacyAssigned) {
      return res.status(403).json({ message: "This prescription was not assigned to this pharmacy" });
    }

    const cleanedReason = String(reason || "").trim().slice(0, 400);
    if (!Array.isArray(prescription.fakeReports)) {
      prescription.fakeReports = [];
    }
    const existingIndex = prescription.fakeReports.findIndex(
      (item) => String(item.pharmacyId) === String(pharmacyId)
    );

    if (existingIndex >= 0) {
      prescription.fakeReports[existingIndex].reason = cleanedReason;
      prescription.fakeReports[existingIndex].createdAt = new Date();
    } else {
      prescription.fakeReports.push({
        pharmacyId,
        reason: cleanedReason
      });
    }

    const assignedPharmacyIds = (prescription.sentToPharmacies || []).map((id) => String(id));
    prescription.sentToPharmacies = [];
    prescription.status = "manual_review";
    await prescription.save();

    await Notification.updateMany(
      {
        userId: { $in: assignedPharmacyIds },
        type: "manual_review_request",
        "meta.prescriptionId": String(prescriptionId)
      },
      {
        $set: {
          actionLabel: "",
          actionPath: "",
          read: true,
          "meta.reviewed": true
        }
      }
    );

    await PharmacyResponse.deleteMany({ prescriptionId });
    await Notification.deleteMany({
      userId: prescription.userId,
      type: "pharmacy_offer",
      "meta.prescriptionId": String(prescriptionId)
    });

    const [pharmacyUser, admins] = await Promise.all([
      User.findById(pharmacyId, { name: 1 }),
      User.find({ role: "admin" }, { _id: 1 })
    ]);
    const pharmacyName = String(pharmacyUser?.name || "A pharmacy");
    const reasonSuffix = cleanedReason ? ` Reason: ${cleanedReason}` : "";

    await notifyUser(
      req,
      prescription.userId,
      `Your prescription was reported as potentially fake and sent to admin for verification.${reasonSuffix}`,
      {
      type: "prescription_flagged_fake",
      meta: {
        prescriptionId: String(prescription._id),
        reportedByPharmacyId: String(pharmacyId),
        reason: cleanedReason
      }
      }
    );

    for (const admin of admins) {
      await notifyUser(req, admin._id, `${pharmacyName} reported a prescription as potentially fake.${reasonSuffix}`, {
        type: "prescription_flagged_fake",
        actionLabel: "Review",
        actionPath: "/admin-dashboard/manual-review",
        meta: {
          prescriptionId: String(prescription._id),
          reportedByPharmacyId: String(pharmacyId),
          patientId: String(prescription.userId),
          reason: cleanedReason
        }
      });
    }

    await notifyUser(req, pharmacyId, "You reported this prescription for admin review.", {
      type: "prescription_flagged_fake",
      meta: {
        prescriptionId: String(prescription._id)
      }
    });

    const io = req.app.get("io");
    if (io) {
      const payload = {
        prescriptionId: String(prescription._id),
        status: prescription.status
      };
      io.to(`prescription:${prescription._id}`).emit("prescription-update", payload);
      io.emit("prescription-update", payload);
    }

    res.json({
      message: "Prescription reported for admin verification",
      status: prescription.status
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getPrescriptionOffers = async (req, res) => {
  try {
    const { prescriptionId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(prescriptionId)) {
      return res.status(400).json({ message: "Invalid prescriptionId" });
    }

    const prescription = await Prescription.findById(prescriptionId);
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }
    if (req.user.role === "patient" && String(prescription.userId) !== String(req.user.id)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    if (
      req.user.role === "pharmacy" &&
      !(prescription.sentToPharmacies || []).some((id) => String(id) === String(req.user.id))
    ) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const responses = await PharmacyResponse.find({ prescriptionId })
      .sort({ createdAt: -1 })
      .populate("pharmacyId", "name address");

    const offers = responses.map((item) => ({
      id: item._id,
      prescriptionId: item.prescriptionId,
      pharmacyId: item.pharmacyId?._id || null,
      pharmacyName: item.pharmacyId?.name || "Unknown Pharmacy",
      pharmacyAddress: item.pharmacyId?.address || "",
      availableMedicines: item.availableMedicines || [],
      unavailableMedicines: item.unavailableMedicines || [],
      billItems: item.billItems || [],
      price: item.price,
      deliveryTime: item.deliveryTime || "",
      notes: item.notes || "",
      createdAt: item.createdAt
    }));

    res.json(offers);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getPharmacyOrders = async (req, res) => {
  try {
    const pharmacyId = req.user.id;

    const orders = await Order.find({ pharmacyId })
      .sort({ createdAt: -1 })
      .populate("prescriptionId", "file fileUrl")
      .select("_id prescriptionId totalPrice status createdAt");

    const result = orders.map((order) => ({
      orderId: order._id,
      prescriptionId: order.prescriptionId?._id || order.prescriptionId,
      prescriptionFile: order.prescriptionId?.file || "",
      prescriptionFileUrl: order.prescriptionId?.fileUrl || "",
      totalPrice: order.totalPrice,
      status: order.status,
      createdAt: order.createdAt
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.calculatePrice = async (req, res) => {
  try {
    const pharmacyId = req.user.id;
    await ensureInventorySeeded(pharmacyId);
    const medicines = Array.isArray(req.body?.medicines) ? req.body.medicines : [];
    if (medicines.length === 0) {
      return res.status(400).json({ message: "medicines[] is required" });
    }

    const inventoryMedicines = await Medicine.find({ pharmacyId });
    const pharmacyInventory = await PharmacyInventory.findOne({ pharmacyId });
    const legacyMedicines = (pharmacyInventory?.medicines || []).map((item) => ({
      _id: item.medicineId || null,
      name: item.name,
      dosage: item.dosage || "",
      price: Number(item.price || 0),
      stock: Number(item.quantity || 0)
    }));
    const mergedInventory = [...inventoryMedicines, ...legacyMedicines];
    const byId = new Map(
      mergedInventory
        .filter((item) => item?._id)
        .map((item) => [String(item._id), item])
    );

    let totalPrice = 0;
    const pricedItems = [];
    const unavailable = [];

    for (const item of medicines) {
      const requestedName = normalizeMedicineName(item.name);
      const requestedDosage = String(item.dosage || "").trim().toLowerCase();
      const quantity = Number(item.quantity || 0);
      if (!requestedName || quantity <= 0) {
        continue;
      }

      let selected = null;
      if (item.medicineId && byId.has(String(item.medicineId))) {
        selected = byId.get(String(item.medicineId));
      } else {
        selected =
          mergedInventory.find(
            (med) =>
              normalizeMedicineName(med.name) === requestedName &&
              String(med.dosage || "").trim().toLowerCase() === requestedDosage
          ) ||
          mergedInventory.find((med) => normalizeMedicineName(med.name) === requestedName);
      }

      if (!selected || Number(selected.stock || 0) <= 0 || Number(selected.stock || 0) < quantity) {
        unavailable.push({
          name: item.name,
          dosage: item.dosage || "",
          quantity
        });
        continue;
      }

      const unitPrice = Number(selected.price || 0);
      const linePrice = unitPrice * quantity;
      totalPrice += linePrice;
      pricedItems.push({
        medicineId: selected._id,
        name: selected.name,
        dosage: selected.dosage || "",
        quantity,
        unitPrice,
        linePrice: Number(linePrice.toFixed(2))
      });
    }

    res.json({
      totalPrice: Number(totalPrice.toFixed(2)),
      pricedItems,
      unavailable,
      availableMedicines: pricedItems.map((item) => item.name)
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to calculate price" });
  }
};

exports.addMedicine = async (req, res) => {
  try {
    const pharmacyId = req.user.id;
    const { name, dosage, price, stock } = req.body;

    if (!name) {
      return res.status(400).json({ message: "name is required" });
    }

    const medicine = await Medicine.findOneAndUpdate(
      { pharmacyId, name: String(name).trim(), dosage: String(dosage || "").trim() },
      {
        pharmacyId,
        name: String(name).trim(),
        dosage: String(dosage || "").trim(),
        price: Number(price || 0),
        stock: Number(stock || 0)
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json({ success: true, medicine });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getMedicines = async (req, res) => {
  try {
    const pharmacyId = req.user.id;
    const medicines = await Medicine.find({ pharmacyId }).sort({ name: 1, dosage: 1 });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateMedicine = async (req, res) => {
  try {
    const pharmacyId = req.user.id;
    const { id } = req.params;
    const { name, dosage, price, stock } = req.body;

    const medicine = await Medicine.findOneAndUpdate(
      { _id: id, pharmacyId },
      {
        ...(name !== undefined ? { name: String(name).trim() } : {}),
        ...(dosage !== undefined ? { dosage: String(dosage).trim() } : {}),
        ...(price !== undefined ? { price: Number(price || 0) } : {}),
        ...(stock !== undefined ? { stock: Number(stock || 0) } : {})
      },
      { new: true }
    );

    if (!medicine) {
      return res.status(404).json({ message: "Medicine not found" });
    }

    res.json({ success: true, medicine });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteMedicine = async (req, res) => {
  try {
    const pharmacyId = req.user.id;
    const { id } = req.params;

    const medicine = await Medicine.findOneAndDelete({ _id: id, pharmacyId });
    if (!medicine) {
      return res.status(404).json({ message: "Medicine not found" });
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
