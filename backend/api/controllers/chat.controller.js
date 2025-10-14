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

// Lấy thông tin chi tiết cuộc trò chuyện
// [GET] /api/chat/conversation/:conversationId
module.exports.getConversationById = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const data = await conversationModel.getConversationById(conversationId);
    res.json({ code: "success", data });
  } catch (error) {
    console.error("getConversationById:", error);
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

// Tạo cuộc trò chuyện cộng đồng
// [POST] /api/chat/conversation/join
module.exports.joinGroup = async (req, res) => {
  try {
    const { userId, conversationId } = req.body;

    if (!userId || !conversationId) {
      return res.status(400).json({
        code: "error",
        message: "Thiếu thông tin tham gia nhóm!",
      });
    }

    // Kiểm tra xem conversation có tồn tại & là group không
    const conv = await conversationModel.getConversationById(conversationId);
    if (!conv || conv.Type !== "group") {
      return res.status(400).json({
        code: "error",
        message: "Phòng chat không hợp lệ hoặc không phải cộng đồng!",
      });
    }

    // Thêm user vào phòng nếu chưa có
    const exists = await memberModel.isMember(conversationId, userId);
    if (exists) {
      return res.json({ code: "success", message: "Bạn đã ở trong nhóm này rồi!" });
    }

    await memberModel.addMember(conversationId, userId);

    res.json({ code: "success", message: "Tham gia nhóm thành công!" });
  } catch (error) {
    console.error("joinGroup:", error);
    res.status(500).json({
      code: "error",
      message: "Lỗi khi tham gia nhóm!",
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
    const { userId, conversationId, content } = req.body;
    if (!userId || !conversationId || !content) {
      return res.status(400).json({ code: "error", message: "Thiếu dữ liệu gửi tin nhắn!" });
    }

    const msg = await messageModel.createMessage(userId, conversationId, content);
    res.json({ code: "success", data: msg });
  } catch (error) {
    console.error("sendMessage:", error);
    res.status(500).json({ code: "error", message: "Lỗi gửi tin nhắn!" });
  }
};
