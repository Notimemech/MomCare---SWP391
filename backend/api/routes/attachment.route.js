const express = require("express");
const router = express.Router();
const controller = require("../controllers/attachment.controller");

router.get("/", controller.index);

router.get("/detail/:id", controller.detail);

router.post("/create", controller.create);

router.delete("/delete/:id", controller.delete);

module.exports = router;
