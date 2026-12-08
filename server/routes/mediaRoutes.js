const router = require("express").Router();
const auth = require("../middleware/adminAuth");
const upload = require("../middleware/mediaUpload");
const controller = require("../controllers/mediaController");

router.use(auth);
router.post("/upload", upload.array("images", 20), controller.upload);
router.get("/", controller.list);
router.patch("/:id", controller.update);
router.delete("/:id", controller.remove);
module.exports = router;
