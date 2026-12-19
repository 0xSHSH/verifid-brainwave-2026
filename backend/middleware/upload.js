const { randomUUID } = require("crypto");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
const MAX_SIZE_MB = 5;

const fileFilter = (req, file, cb) => {
  if (ALLOWED_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}. Allowed: JPG, PNG, WEBP, PDF`));
  }
};

const isCloudinaryConfigured =
  !!process.env.CLOUDINARY_CLOUD_NAME &&
  !!process.env.CLOUDINARY_API_KEY &&
  !!process.env.CLOUDINARY_API_SECRET;

let upload;

if (isCloudinaryConfigured) {
  // ─── Cloudinary path ────────────────────────────────────────────────────────
  // NOTE: we intentionally do NOT use the `multer-storage-cloudinary` package.
  // Its latest release (4.0.0) still peer-depends on cloudinary@^1.x, which
  // conflicts with cloudinary@^2.x and breaks `npm install` with an ERESOLVE
  // error on a clean machine. Buffering the file in memory and uploading it
  // ourselves via `cloudinary.uploader.upload_stream` avoids that dependency
  // entirely and is barely more code.
  const cloudinary = require("cloudinary").v2;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const memoryUpload = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: { fileSize: MAX_SIZE_MB * 1024 * 1024 },
  });

  // Wrap multer's `.single("file")` so the route still sees `req.file.path`
  // (the Cloudinary secure_url) and `req.file.filename` (the public_id),
  // matching what routes/upload.js already expects.
  upload = {
    single: (fieldName) => (req, res, next) => {
      memoryUpload.single(fieldName)(req, res, (err) => {
        if (err) return next(err);
        if (!req.file) return next();

        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "verifid-credentials",
            public_id: req.user.id + "-" + randomUUID(),
            resource_type: "auto",
          },
          (error, result) => {
            if (error) return next(error);
            req.file.path = result.secure_url;
            req.file.filename = result.public_id;
            next();
          }
        );
        uploadStream.end(req.file.buffer);
      });
    },
  };

  console.log("✅ Cloudinary storage configured (direct upload_stream, no wrapper package)");
} else {
  // ─── Local disk fallback ──────────────────────────────────────────────────
  const localStorageEngine = multer.diskStorage({
    destination: (req, file, cb) => {
      const dir = path.join(__dirname, "../uploads");
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      cb(null, dir);
    },
    filename: (req, file, cb) => {
      const ext = [".jpg", ".png", ".webp", ".pdf"][ALLOWED_TYPES.indexOf(file.mimetype)];
      const name = `${req.user?.id || "anon"}-${randomUUID()}${ext}`;
      cb(null, name);
    },
  });

  upload = multer({
    storage: localStorageEngine,
    fileFilter,
    limits: { fileSize: MAX_SIZE_MB * 1024 * 1024 },
  });
}

module.exports = upload;
