const express = require("express");
const router = express.Router();
const controller = require("../controllers/chat.controller");

// Conversation
router.get("/conversations/:userId", controller.getConversationsByUser);

router.get("/conversation/:userId", controller.getConversationByUserId);

router.post("/conversation/private", controller.createPrivateConversation);

// Members
router.get("/members/:conversationId", controller.getMembers);

router.get("/mom", controller.getAllMomWithMessages);

router.post("/members", controller.addMember);

// Messages
router.get("/messages/:conversationId", controller.getMessages);

router.get("/messages/private/:userId", controller.getMessagesPrivate);

router.post("/messages", controller.sendMessage);

module.exports = router;
