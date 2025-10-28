const conversationModel = require("../models/conversationModel");
const messageModel = require("../models/messageModel");
const memberModel = require("../models/conversationMemberModel");

// CONVERSATION

// Lấy Conversation của user 1-1, không có thì tạo mới
// [GET] /api/chat/conversation/:userId
module.exports.getConversationByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    let data = await conversationModel.getConversationByUserIdPrivate(userId);

    if (data === undefined) {
      const conversation = await conversationModel.createConversation();
      await memberModel.addMember(conversation.ConversationID, userId);
      data = await conversationModel.getConversationByUserIdPrivate(userId);
    }

    res.json({ code: "success", data });
  } catch (error) {
    console.error(error);
    res.status(500).json({ code: "error", message: "Lỗi lấy chi tiết cuộc trò chuyện!" });
  }
};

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
          latestMessage: lastestMessage ? (lastestMessage.Content ? lastestMessage.Content : `${mom.Username} đã gửi 1 ảnh`) : "Chưa có tin nhắn",
          messageCreatedAt: lastestMessage ? lastestMessage.CreatedAt : new Date().toISOString(),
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

// Lấy danh sách tất cả nhóm chat trong hệ thống
// [GET] /api/chat/group
module.exports.getAllGroup = async (req, res) => {
  try {
    const groups = await memberModel.getAllGroup();

    res.json({ code: "success", data: groups });
  } catch (error) {
    console.error("getAllGroup:", error);
    res.status(500).json({
      code: "error",
      message: "Lỗi lấy danh sách Mom và tin nhắn mới nhất!",
    });
  }
};

// Lấy thông tin chi tiết trong 1 đoạn chat
// [GET] /api/chat/group/:groupId
module.exports.getGroupDetail = async (req, res) => {
  try {
    const { groupId } = req.params;
    const group = await memberModel.getGroupDetail(groupId);

    res.json({ code: "success", data: group });
  } catch (error) {
    console.error("getAllGroup:", error);
    res.status(500).json({
      code: "error",
      message: "Lỗi lấy danh sách Mom và tin nhắn mới nhất!",
    });
  }
};

// Sửa thông tin group
// [PUT] /api/chat/group/:groupId
module.exports.updateGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const { Name, Description, Image } = req.body;
    if (!Name || !Description || !Image) {
      return res.status(400).json({ code: "error", message: "Thiếu dữ liệu cập nhật nhóm!" });
    }

    await memberModel.updateGroup(groupId, Name, Description, Image);
    res.json({ code: "success", message: "Cập nhật nhóm thành công!" });
  } catch (error) {
    console.error("sendMessage:", error);
    res.status(500).json({ code: "error", message: "Lỗi cập nhật nhóm!" });
  }
};

// Xóa chat
// [DELETE] /api/chat/group/:groupId
module.exports.deleteGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    await memberModel.deleteGroup(groupId);

    return res.json({ code: 200, message: "Đã xóa nhóm!" });
  } catch (error) {
    return res.status(500).json({ code: 500, message: error.message });
  }
};

// Xóa tin nhắn
// [DELETE] /api/chat/messages/:messagesId
module.exports.deleteMessage = async (req, res) => {
  try {
    const { messagesId } = req.params;
    console.log(messagesId);
    
    await messageModel.deleteMessage(messagesId);

    return res.json({ code: "success", message: "Đã xóa tin nhắn!" });
  } catch (error) {
    return res.status(500).json({ code: "error", message: error.message });
  }
};

// Thêm thành viên vào đoạn chat cộng đồng
// [POST] /api/chat/members
module.exports.addMember = async (req, res) => {
  try {
    const { groupId, userId } = req.body;
    const group = await memberModel.getGroupDetail(groupId);

    let data = await conversationModel.getConversationByUserIdGroup(userId, groupId, "group");

    if (data === undefined && userId) {
      const info = await memberModel.addMember(group[0].ConversationID, userId);
      data = await conversationModel.getConversationByUserIdGroup(info.UserID, groupId, "group");
    } else {
      data = {
        ...data,
        UserID: data.UserID,
        ConversationID: data.ConversationID,
      }
    }

    res.json({ code: "success", data });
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

// Gửi tin nhắn mới 1-1
// [POST] /api/chat/private/messages
module.exports.sendPrivateMessage = async (req, res) => {
  try {
    const { SenderID, ConversationID, Content, Image, CreatedAt } = req.body;

    const msg = await messageModel.createMessage(SenderID, ConversationID, Content, Image, CreatedAt);
    res.json({ code: "success", data: msg });
  } catch (error) {
    console.error("sendMessage:", error);
    res.status(500).json({ code: "error", message: "Lỗi gửi tin nhắn!" });
  }
};

// Gửi tin nhắn mới vào group
// [POST] /api/chat/group/messages
module.exports.sendGroupMessage = async (req, res) => {
  try {
    const { UserID, ConversationID, Content, Image, CreatedAt } = req.body;

    const msg = await messageModel.createMessage(UserID, ConversationID, Content, Image, CreatedAt);
    res.json({ code: "success", data: msg });
  } catch (error) {
    console.error("sendMessage:", error);
    res.status(500).json({ code: "error", message: "Lỗi gửi tin nhắn!" });
  }
};

// Tạo group mới
// [POST] /api/chat/group
module.exports.createGroup = async (req, res) => {
  try {
    const { Name, Description, Image } = req.body;
    if (!Name || !Description || !Image) {
      return res.status(400).json({ code: "error", message: "Thiếu dữ liệu tạo nhóm!" });
    }

    const group = await conversationModel.createConversation(Name, 'group', Description, Image);
    res.json({ code: "success", data: group });
  } catch (error) {
    console.error("sendMessage:", error);
    res.status(500).json({ code: "error", message: "Lỗi tạo nhóm!" });
  }
};
