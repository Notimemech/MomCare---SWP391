const express = require("express");
const router = express.Router();
const controller = require("../controllers/messageModel.controller");

router.get("/", controller.index);

router.get("/detail/:id", controller.detail);

router.post("/create", controller.create);

router.put("/update/:id", controller.update);

router.delete("/delete/:id", controller.delete);

router.get("/conversation/:conversationId", controller.getByConversation);

router.post("/reply", controller.reply); // 

module.exports = router;
