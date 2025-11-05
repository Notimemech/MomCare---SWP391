const ConversationModel = require("../models/conversationModelModel");

// [GET] /api/conversation/
module.exports.index = async (req, res) => {
  try {
    const data = await ConversationModel.getAllConversations();
    return res.json({ code: 200, message: "Thành công!", data });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [GET] /api/conversation/detail/:id
module.exports.detail = async (req, res) => {
  try {
    const data = await ConversationModel.getConversationById(req.params.id);
    if (!data) return res.json({ code: 404, message: "Không tìm thấy!" });
    return res.json({ code: 200, message: "Thành công!", data });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [POST] /api/conversation/create
module.exports.create = async (req, res) => {
  try {
    if (!req.body.Name) return res.json({ code: 400, message: "Thiếu Name!" });
    await ConversationModel.createConversation(req.body);
    return res.json({ code: 200, message: "Thêm thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thêm thất bại!" });
  }
};

// [PUT] /api/conversation/update/:id
module.exports.update = async (req, res) => {
  try {
    await ConversationModel.updateConversation(req.params.id, req.body);
    return res.json({ code: 200, message: "Cập nhật thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Cập nhật thất bại!" });
  }
};

// [DELETE] /api/conversation/delete/:id
module.exports.delete = async (req, res) => {
  try {
    await ConversationModel.deleteConversation(req.params.id);
    return res.json({ code: 200, message: "Xóa thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Xóa thất bại!" });
  }
};
