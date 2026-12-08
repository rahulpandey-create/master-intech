const db = require("../config/db");
const fs = require("fs");
const path = require("path");

const publicPath = (filename) => `/uploads/media/${filename}`;

exports.upload = async (req, res, next) => {
  try {
    const files = req.files || [];
    if (!files.length) return res.status(400).json({ success: false, message: "Choose at least one image." });
    const values = files.map((file) => [
      file.filename,
      file.originalname.slice(0, 255),
      file.mimetype,
      file.size,
      publicPath(file.filename),
      req.admin?.id || req.admin?.adminId || null,
    ]);
    const [result] = await db.query(
      "INSERT INTO media_assets (filename, original_name, mime_type, file_size, file_path, uploaded_by) VALUES ?",
      [values]
    );
    const items = files.map((file, index) => ({
      id: result.insertId + index,
      filename: file.filename,
      original_name: file.originalname,
      mime_type: file.mimetype,
      file_size: file.size,
      file_path: publicPath(file.filename),
      alt_text: "",
      created_at: new Date().toISOString(),
    }));
    return res.status(201).json({ success: true, items });
  } catch (error) {
    // Do not leave files behind if the database insert fails.
    (req.files || []).forEach((file) => fs.promises.unlink(file.path).catch(() => {}));
    next(error);
  }
};

exports.list = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(60, Math.max(1, Number.parseInt(req.query.limit, 10) || 24));
    const offset = (page - 1) * limit;
    const search = String(req.query.q || "").trim().slice(0, 120);
    const where = search ? "WHERE original_name LIKE ? OR filename LIKE ?" : "";
    const params = search ? [`%${search}%`, `%${search}%`] : [];
    const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM media_assets ${where}`, params);
    const [items] = await db.query(
      `SELECT id, filename, original_name, mime_type, file_size, file_path, alt_text, uploaded_by, created_at FROM media_assets ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    res.json({ success: true, items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
};

exports.update = async (req, res, next) => {
  try {
    const altText = String(req.body.alt_text || "").trim().slice(0, 255);
    const [result] = await db.execute("UPDATE media_assets SET alt_text = ? WHERE id = ?", [altText, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: "Image not found." });
    res.json({ success: true, alt_text: altText });
  } catch (error) { next(error); }
};

exports.remove = async (req, res, next) => {
  try {
    const [[asset]] = await db.execute("SELECT id, filename, file_path FROM media_assets WHERE id = ?", [req.params.id]);
    if (!asset) return res.status(404).json({ success: false, message: "Image not found." });
    const [references] = await db.execute(
      "SELECT id FROM blogs WHERE featured_image = ? OR content LIKE ? LIMIT 1",
      [asset.file_path, `%${asset.file_path}%`]
    );
    if (references.length) return res.status(409).json({ success: false, message: "This image is being used by a blog. Remove its references before deleting it." });
    await db.execute("DELETE FROM media_assets WHERE id = ?", [asset.id]);
    const filePath = path.join(__dirname, "..", "uploads", "media", asset.filename);
    await fs.promises.unlink(filePath).catch((error) => { if (error.code !== "ENOENT") throw error; });
    res.json({ success: true, message: "Image deleted." });
  } catch (error) { next(error); }
};
