const conversationModel = require("../models/conversationModel");
const messageModel = require("../models/messageModel");
const memberModel = require("../models/conversationMemberModel");

// CONVERSATION

// Lấy danh sách tất cả cuộc trò chuyện của user
// [GET] /api/chat/conversations/:userId
module.exports.getConversationsByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const data = await conversationModel.getConversationsByUser(userId);
    res.json({ code: "success", data });
  } catch (error) {
    console.error("getConversationsByUser:", error);
    res.status(500).json({ code: "error", message: "Lỗi lấy danh sách cuộc trò chuyện!" });
  }
};

// Lấy Conversation Id của user
// [GET] /api/chat/conversation/:userId
module.exports.getConversationByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const data = await conversationModel.getConversationByUserId(userId);
    res.json({ code: "success", data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ code: "error", message: "Lỗi lấy chi tiết cuộc trò chuyện!" });
  }
};

// Tạo cuộc trò chuyện 1 - 1
// [POST] /api/chat/conversation/private
module.exports.createPrivateConversation = async (req, res) => {
  try {
    const { user1, user2 } = req.body;

    if (!user1 || !user2) {
      return res.status(400).json({
        code: "error",
        message: "Thiếu thông tin user!",
      });
    }

    // Kiểm tra xem đã có phòng 1-1 chưa
    const existing = await conversationModel.findPrivateConversation(user1, user2);
    if (existing) {
      return res.json({
        code: "success",
        data: { conversationId: existing.ConversationID, existed: true },
      });
    }

    // Tạo phòng mới
    const conversation = await conversationModel.createConversation(null, "private");
    const conversationId = conversation.ConversationID;

    // Thêm 2 người vào phòng
    await memberModel.addMember(conversationId, user1);
    await memberModel.addMember(conversationId, user2);

    res.json({
      code: "success",
      data: { conversationId, existed: false },
    });
  } catch (error) {
    console.error("createOrGetPrivateConversation:", error);
    res.status(500).json({
      code: "error",
      message: "Lỗi tạo hoặc lấy phòng 1-1!",
    });
  }
};

// MEMBER

// Lấy danh sách thành viên trong đoạn chat
// [GET] /api/chat/members/:conversationId
module.exports.getMembers = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const members = await memberModel.getMembersByConversation(conversationId);
    res.json({ code: "success", data: members });
  } catch (error) {
    console.error("getMembers:", error);
    res.status(500).json({ code: "error", message: "Lỗi lấy danh sách thành viên!" });
  }
};

// Lấy danh sách tất cả Mom trong hệ thống
// [GET] /api/chat/mom
module.exports.getAllMomWithMessages = async (req, res) => {
  try {
    const moms = await memberModel.getAllMom();

    // Dùng Promise.all để chờ tất cả truy vấn bất đồng bộ cùng lúc
    const dataFinal = await Promise.all(
      moms.map(async (mom) => {
        const lastestMessage = await memberModel.getLatestMessage(mom.UserID[0]);
        return {
          ...mom,
          UserID: mom.UserID[0],
          latestMessage: lastestMessage ? lastestMessage.Content : null,
          messageCreatedAt: lastestMessage ? lastestMessage.CreatedAt : null,
        };
      })
    );

    res.json({ code: "success", data: dataFinal });
  } catch (error) {
    console.error("getAllMomWithMessages:", error);
    res.status(500).json({
      code: "error",
      message: "Lỗi lấy danh sách Mom và tin nhắn mới nhất!",
    });
  }
};

// Thêm thành viên vào đoạn chat
// [POST] /api/chat/members
module.exports.addMember = async (req, res) => {
  try {
    const { conversationId, userId, role } = req.body;
    await memberModel.addMember(conversationId, userId, role);
    res.json({ code: "success", message: "Thêm thành viên thành công!" });
  } catch (error) {
    console.error("addMember:", error);
    res.status(500).json({ code: "error", message: "Lỗi thêm thành viên!" });
  }
};

// MESSAGE

// Lấy tin nhắn trong cuộc trò chuyện
// [GET] /api/chat/messages/:conversationId
module.exports.getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const data = await messageModel.getMessagesByConversation(conversationId);
    res.json({ code: "success", data });
  } catch (error) {
    console.error("getMessages:", error);
    res.status(500).json({ code: "error", message: "Lỗi lấy tin nhắn!" });
  }
};

// Lấy tin nhắn của user trong cuộc trò chuyện private
// [GET] /api/chat/messages/private/:userId
module.exports.getMessagesPrivate = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const data = await messageModel.getPrivateMessagesByUser(userId);
    res.json({ code: "success", data });
  } catch (error) {
    console.error("getMessages:", error);
    res.status(500).json({ code: "error", message: "Lỗi lấy tin nhắn!" });
  }
};

// Gửi tin nhắn mới
// [POST] /api/chat/messages
module.exports.sendMessage = async (req, res) => {
  try {
    const { SenderID, ConversationID, Content } = req.body;
    if (!SenderID || !ConversationID || !Content) {
      return res.status(400).json({ code: "error", message: "Thiếu dữ liệu gửi tin nhắn!" });
    }

    const msg = await messageModel.createMessage(SenderID, ConversationID, Content);
    res.json({ code: "success", data: msg });
  } catch (error) {
    console.error("sendMessage:", error);
    res.status(500).json({ code: "error", message: "Lỗi gửi tin nhắn!" });
  }
};
