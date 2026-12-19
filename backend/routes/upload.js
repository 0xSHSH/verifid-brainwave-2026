const express = require("express");
const authMiddleware = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();

// ─── POST /api/upload ─────────────────────────────────────────────────────────
// Upload a certificate file. Returns URL + publicId for use in credential creation.
router.post("/", authMiddleware, upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    // Cloudinary sets req.file.path to an absolute https:// URL.
    // Local disk storage sets req.file.path to a filesystem path, which is
    // useless to the browser — build a proper /uploads/<file> URL instead.
    const isCloudinary = typeof req.file.path === "string" && /^https?:\/\//.test(req.file.path);
    const fileUrl = isCloudinary
      ? req.file.path
      : `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    const filePublicId = req.file.filename || req.file.public_id || null;

    res.json({
      fileUrl,
      filePublicId,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Multer error handler
router.use((err, req, res, next) => {
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "File too large (max 5MB)" });
  }
  if (err.message?.includes("Unsupported file type")) {
    return res.status(415).json({ error: err.message });
  }
  next(err);
});

module.exports = router;
