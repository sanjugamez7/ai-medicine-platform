const multer = require("multer");
const path = require("path");

const ALLOWED_EXTENSIONS = new Set([".pdf", ".jpg", ".jpeg", ".png"]);

const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  if (file.fieldname !== "file" && file.fieldname !== "licenseFile") {
    return cb(null, true);
  }

  const extension = path.extname(file.originalname || "").toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(extension)) {
    return cb(new Error("Only PDF, JPG, JPEG, and PNG files are allowed"), false);
  }

  cb(null, true);
}

const upload = multer({
  storage: storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

upload.uploadPrescriptionSingle = (req, res, next) => {
  upload.single("file")(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "File too large. Max size is 10MB." });
      }
      return res.status(400).json({ message: `Upload error: ${err.message}` });
    }

    return res.status(400).json({ message: err.message || "Invalid upload file." });
  });
};

upload.uploadLicenseSingle = (req, res, next) => {
  upload.single("licenseFile")(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ message: "License file too large. Max size is 10MB." });
      }
      return res.status(400).json({ message: `Upload error: ${err.message}` });
    }

    return res.status(400).json({ message: err.message || "Invalid license file." });
  });
};

module.exports = upload;
