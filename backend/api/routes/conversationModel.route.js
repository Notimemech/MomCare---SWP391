const express = require("express");
const router = express.Router();
const controller = require("../controllers/conversationModel.controller");

router.get("/", controller.index);

router.get("/detail/:id", controller.detail);

router.post("/create", controller.create);

router.put("/update/:id", controller.update);

router.delete("/delete/:id", controller.delete);

module.exports = router;
