const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const uploadDir = path.join(__dirname, "..", "uploads", "media");
fs.mkdirSync(uploadDir, { recursive: true });
const extensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

module.exports = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const ext = extensions[file.mimetype];
      cb(null, `${Date.now()}-${crypto.randomBytes(10).toString("hex")}${ext}`);
    },
  }),
  limits: { fileSize: 1 * 1024 * 1024, files: 20 },
  fileFilter: (_req, file, cb) => {
    if (!extensions[file.mimetype]) return cb(new Error("Only JPG, PNG, WEBP and AVIF images are allowed."));
    cb(null, true);
  },
});
