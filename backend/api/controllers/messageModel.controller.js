const MessageModel = require("../models/messageModelModel");

module.exports.index = async (req, res) => {
  try {
    const data = await MessageModel.getAllMessages();
    return res.json({ code: 200, message: "Thành công!", data });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

module.exports.detail = async (req, res) => {
  try {
    const msg = await MessageModel.getMessageById(req.params.id);
    if (!msg) return res.json({ code: 404, message: "Không tìm thấy!" });
    return res.json({ code: 200, message: "Thành công!", data: msg });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

module.exports.create = async (req, res) => {
  try {
    await MessageModel.createMessage(req.body);
    return res.json({ code: 200, message: "Thêm thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thêm thất bại!" });
  }
};

module.exports.update = async (req, res) => {
  try {
    await MessageModel.updateMessage(req.params.id, req.body);
    return res.json({ code: 200, message: "Cập nhật thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Cập nhật thất bại!" });
  }
};

module.exports.delete = async (req, res) => {
  try {
    await MessageModel.deleteMessage(req.params.id);
    return res.json({ code: 200, message: "Xóa thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Xóa thất bại!" });
  }
};
