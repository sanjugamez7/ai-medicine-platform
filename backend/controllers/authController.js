const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { uploadBufferToCloudinary } = require("../utils/cloudinaryUpload");
const seedInventory = require("../seed/pharmacyInventorySeed");

exports.register = async (req, res) => {
  try {

    const { name, email, password, role, address, licenseNumber } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "name, email, password and role are required" });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let status = "active";
    let licenseFile = "";

    if (role === "pharmacy") {
      status = "pending";

       if (!address) {
        return res.status(400).json({ message: "Pharmacy address is required" });
      }
      if (!licenseNumber) {
        return res.status(400).json({ message: "License number is required for pharmacy registration" });
      }
      if (!req.file) {
        return res.status(400).json({ message: "License file is required for pharmacy registration" });
      }

      if (req.file) {
        let uploaded;
        try {
          uploaded = await uploadBufferToCloudinary(req.file.buffer, {
            folder: "ai-medicine/licenses",
            mimeType: req.file.mimetype,
            fileName: req.file.originalname
          });
        } catch (uploadError) {
          const detail =
            uploadError?.error?.message ||
            uploadError?.message ||
            JSON.stringify(uploadError);
          return res.status(400).json({ message: `License upload failed: ${detail}` });
        }
        licenseFile = uploaded.secure_url;
      }
    }

    const user = new User({
      name,
      email,
      password: hashedPassword,
      role,
      address,
      licenseNumber,
      licenseFile,
      status
    });

    await user.save();

    if (role === "pharmacy") {
      try {
        await seedInventory(user._id);
      } catch (seedError) {
        console.error("Inventory seed failed for pharmacy:", seedError.message);
      }
    }

    res.json({
      message: "Registration successful"
    });

  } catch (error) {
    console.error(error);
    if (error?.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    res.status(500).json({ message: "Registration failed. Please try again." });
  }
};

exports.login = async (req, res) => {

  try {

    const { email, password, role } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const selectedRole = String(role || user.role).toLowerCase();
    if (user.role !== selectedRole) {
      return res.status(400).json({ message: "Invalid role selected" });
    }

    if (user.role === "pharmacy" && user.status !== "active") {
      return res.status(403).json({ message: "Pharmacy account is not active yet" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token, user });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }

};
