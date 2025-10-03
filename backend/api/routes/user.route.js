const express = require("express");
const router = express.Router();

const controller = require("../controllers/user.controller");

router.get("/", controller.index);
router.get("/detail/:UserID", controller.detail);
router.post("/create", controller.create);
router.put("/update/:UserID", controller.update);
router.delete("/delete/:UserID", controller.delete);

module.exports = router;
