const cloudinary = require("../config/cloudinary");

async function uploadBufferToCloudinary(buffer, options = {}) {
  if (!buffer || !Buffer.isBuffer(buffer) || buffer.length === 0) {
    const err = new Error("Empty upload buffer");
    err.code = "EMPTY_BUFFER";
    throw err;
  }

  const mimeType = options.mimeType || "application/octet-stream";
  const base64 = buffer.toString("base64");
  const dataUri = `data:${mimeType};base64,${base64}`;

  return cloudinary.uploader.upload(dataUri, {
    resource_type: "auto",
    folder: options.folder || "ai-medicine",
    public_id: options.publicId || undefined,
    filename_override: options.fileName || undefined
  });
}

module.exports = {
  uploadBufferToCloudinary
};
