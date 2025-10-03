const express = require("express");
const router = express.Router();

const controller = require("../controllers/user.controller");

router.get("/", controller.index);
router.get("/detail/:UserID", controller.detail);
router.post("/create", controller.create);
router.put("/updateinfor/:UserID", controller.updateinfor);
// router.put("/updaterole/:UserID", controller.updaterole);
router.delete("/delete/:UserID", controller.delete);

module.exports = router;
