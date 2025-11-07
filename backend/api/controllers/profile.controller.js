const profileModel = require("../models/profileModel");

//  Lưu mỗi lần nhập thành một dòng mới
exports.saveProfile = async (req, res) => {
  try {
    const { UserID, PregnancyStartDate, DueDate, CurrentStage } = req.body;

    const result = await profileModel.createProfile({
      UserID,
      PregnancyStartDate,
      DueDate,
      CurrentStage,
    });

    res.status(200).json({
      message: "Tạo mới hồ sơ thai kỳ thành công!",
      profile: result,
    });
  } catch (err) {
    console.error(" Lỗi khi lưu profile:", err);
    res.status(500).json({ message: "Lỗi khi lưu dữ liệu", error: err.message });
  }
};

//  Lấy danh sách tất cả các lần nhập (các hồ sơ)
exports.getProfilesByUser = async (req, res) => {
  try {
    const userId = req.params.userId;
    const profiles = await profileModel.getProfilesByUser(userId);
    res.status(200).json(profiles);
  } catch (err) {
    console.error(" Lỗi khi lấy danh sách profile:", err);
    res.status(500).json({ message: "Lỗi khi truy vấn dữ liệu", error: err.message });
  }
};

//  Lấy danh sách tất cả các lần nhập (các hồ sơ)
exports.getLatestProfile = async (req, res) => {
  try {
    const userId = req.params.userId;
    const latestProfile = await profileModel.getLatestProfile(userId);
    res.status(200).json(latestProfile);
  } catch (err) {
    console.error(" Lỗi khi lấy profile", err);
    res.status(500).json({ message: "Lỗi khi truy vấn dữ liệu", error: err.message });
  }
};
