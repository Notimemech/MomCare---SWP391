const ParticipationModel = require("../models/participationModel");

module.exports.index = async (req, res) => {
  try {
    const data = await ParticipationModel.getAllParticipations();
    return res.json({ code: 200, message: "Thành công!", data });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

module.exports.create = async (req, res) => {
  try {
    await ParticipationModel.createParticipation(req.body);
    return res.json({ code: 200, message: "Thêm thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Thêm thất bại!" });
  }
};

module.exports.delete = async (req, res) => {
  try {
    const { ConversationModelID, UserID, ModelID } = req.body;
    await ParticipationModel.deleteParticipation(ConversationModelID, UserID, ModelID);
    return res.json({ code: 200, message: "Xóa thành công!" });
  } catch (err) {
    console.error(err);
    return res.json({ code: 400, message: "Xóa thất bại!" });
  }
};
