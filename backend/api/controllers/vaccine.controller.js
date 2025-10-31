const VaccineModel = require("../models/vaccineModel");
const sql = require("mssql");
const database = require("../config/database");

// [GET] /api/vaccines
module.exports.index = async (req, res) => {
  try {
    console.log("📥 [API] GET /api/vaccines");
    const { type, sort } = req.query;

    const vaccines = await VaccineModel.getVaccinesFiltered(type, sort);
    console.log("✅ Vaccine data fetched:", vaccines.length);

    return res.json({
      code: 200,
      message: "Lấy danh sách vaccine thành công!",
      data: vaccines,
    });
  } catch (error) {
    console.error("❌ Lỗi khi lấy vaccine:", error);
    return res.status(500).json({
      code: 500,
      message: "Lỗi khi lấy danh sách vaccine!",
      error: error.message,
    });
  }
};

// [GET] /api/vaccines/:id
module.exports.detail = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const vaccine = await VaccineModel.getVaccineById(id);

    if (!vaccine) {
      return res.status(404).json({
        code: 404,
        message: "Không tìm thấy vaccine!",
      });
    }

    return res.json({
      code: 200,
      message: "Lấy chi tiết vaccine thành công!",
      data: vaccine,
    });
  } catch (error) {
    console.error("❌ Lỗi khi lấy vaccine detail:", error);
    return res.status(500).json({
      code: 500,
      message: "Lỗi khi lấy chi tiết vaccine!",
      error: error.message,
    });
  }
};

// [POST] /api/vaccines
module.exports.create = async (req, res) => {
  try {
    const { VaccineName, Pathogen, Description, Benefit, Contraindication } =
      req.body;

    if (!VaccineName) {
      return res.status(400).json({
        code: 400,
        message: "Tên vaccine là bắt buộc!",
      });
    }

    const newVaccine = await VaccineModel.createVaccine({
      VaccineName,
      Pathogen,
      Description,
      Benefit,
      Contraindication,
    });

    return res.json({
      code: 200,
      message: "Thêm vaccine mới thành công!",
      data: newVaccine,
    });
  } catch (error) {
    console.error("❌ Lỗi khi thêm vaccine:", error);
    return res.status(500).json({
      code: 500,
      message: "Lỗi khi thêm vaccine!",
      error: error.message,
    });
  }
};

// [PUT] /api/vaccines/:id
module.exports.update = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { VaccineName, Pathogen, Description, Benefit, Contraindication } =
      req.body;

    await VaccineModel.updateVaccine(id, {
      VaccineName,
      Pathogen,
      Description,
      Benefit,
      Contraindication,
    });

    return res.json({
      code: 200,
      message: "Cập nhật vaccine thành công!",
    });
  } catch (error) {
    console.error("❌ Lỗi khi cập nhật vaccine:", error);
    return res.status(500).json({
      code: 500,
      message: "Lỗi khi cập nhật vaccine!",
      error: error.message,
    });
  }
};

// [DELETE] /api/vaccines/:id
module.exports.remove = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await VaccineModel.deleteVaccine(id);
    return res.json({
      code: 200,
      message: "Đã xóa vaccine thành công!",
    });
  } catch (error) {
    console.error("❌ Lỗi khi xóa vaccine:", error);
    return res.status(500).json({
      code: 500,
      message: "Lỗi khi xóa vaccine!",
      error: error.message,
    });
  }
};

// [PUT] /api/vaccines/restore/:id
module.exports.restore = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    await VaccineModel.restoreVaccine(id);

    return res.json({
      code: 200,
      message: "Khôi phục vaccine thành công!",
    });
  } catch (error) {
    console.error("❌ Lỗi khi khôi phục vaccine:", error);
    return res.status(500).json({
      code: 500,
      message: "Lỗi khi khôi phục vaccine!",
      error: error.message,
    });
  }
};
