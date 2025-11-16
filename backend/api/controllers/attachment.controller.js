const AttachmentModel = require("../models/attachmentModel");

module.exports.index = async (req, res) => {
  try {
    const data = await AttachmentModel.getAllAttachments();
    return res.json({ code: 200, message: "Thành công!", data });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

module.exports.detail = async (req, res) => {
  try {
    const data = await AttachmentModel.getAttachmentById(req.params.id);
    if (!data) return res.json({ code: 404, message: "Không tìm thấy!" });
    return res.json({ code: 200, message: "Thành công!", data });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

module.exports.create = async (req, res) => {
  try {
    await AttachmentModel.createAttachment(req.body);
    return res.json({ code: 200, message: "Thêm thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thêm thất bại!" });
  }
};

module.exports.delete = async (req, res) => {
  try {
    await AttachmentModel.deleteAttachment(req.params.id);
    return res.json({ code: 200, message: "Xóa thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Xóa thất bại!" });
  }
};
