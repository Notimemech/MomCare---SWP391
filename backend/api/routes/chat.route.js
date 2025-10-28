const express = require("express");
const router = express.Router();
const controller = require("../controllers/chat.controller");

// Conversation
router.get("/conversation/:userId", controller.getConversationByUserId);

// Members
router.get("/members/:conversationId", controller.getMembers);

router.get("/mom", controller.getAllMomWithMessages);

router.get("/group", controller.getAllGroup);

router.get("/group/:groupId", controller.getGroupDetail);

router.put("/group/:groupId", controller.updateGroup);

router.delete("/group/:groupId", controller.deleteGroup);

router.post("/group", controller.createGroup);

router.post("/members", controller.addMember);

// Messages
router.get("/messages/:conversationId", controller.getMessages);

router.get("/messages/private/:userId", controller.getMessagesPrivate);

router.post("/private/messages", controller.sendPrivateMessage);

router.post("/group/messages", controller.sendGroupMessage);

router.delete("/messages/:messagesId", controller.deleteMessage);

module.exports = router;
