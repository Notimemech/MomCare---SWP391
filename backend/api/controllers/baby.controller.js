const BabyModel = require("../models/babyModel")

// [GET] /api/baby/:userId
module.exports.getBabiesByUserID = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const babies = await BabyModel.getBabiesByUserID(userId);
    res.json(babies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// [POST] /api/baby
module.exports.createBaby = async (req, res) => {
  try {
    const { UserID, FullName, Gender, BirthDate } = req.body;

    if (!UserID || !FullName || !Gender || !BirthDate) {
      return res.status(400).json({ message: "Thiếu thông tin bắt buộc." });
    }

    const newBaby = await BabyModel.createBaby({ UserID, FullName, Gender, BirthDate });
    res.status(201).json({ message: "Thêm em bé thành công!", baby: newBaby });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// [DELETE] /api/baby/:id
module.exports.deleteBaby = async (req, res) => {
  try {
    const { id } = req.params;
    await BabyModel.deleteBaby(id);
    res.json({ message: "Xóa em bé thành công!" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};