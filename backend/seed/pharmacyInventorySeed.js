const PharmacyInventory = require("../models/PharmacyInventory");
const MedicineCatalog = require("../models/MedicineCatalog");

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function seedInventory(pharmacyId) {
  const medicines = await MedicineCatalog.find();

  const inventoryMedicines = medicines.map((med) => ({
    medicineId: med._id,
    name: med.name,
    dosage: med.dosage || "",
    quantity: randomInt(20, 219),
    price: randomInt(10, 110)
  }));

  const inventory = await PharmacyInventory.findOneAndUpdate(
    { pharmacyId },
    {
      pharmacyId,
      medicines: inventoryMedicines,
      updatedAt: new Date()
    },
    { upsert: true, new: true }
  );

  return inventory;
}

module.exports = seedInventory;
