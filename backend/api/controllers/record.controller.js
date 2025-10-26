const RecordModel = require("../models/recordModel")

// [GET] /api/record/:id
module.exports.getById = async (req, res) => {
  try {
    const schedule = await RecordModel.getRecordsById(req.params.id);
    if (!schedule) return res.status(404).json({ message: "Không tìm thấy lịch sử tiêm" });

    return res.json(schedule);
  } catch (err) {
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [POST] /api/record
module.exports.create = async (req, res) => {
  try {
    const newId = await RecordModel.createRecord(req.body);
    
    const newRecord = await RecordModel.getRecordsById(newId.ScheduleID);

    return res.json(newRecord);
  } catch (err) {
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [DELETE] /api/record/:id
module.exports.delete = async (req, res) => {
  try {
    await RecordModel.deleteRecord(req.params.id);

    return res.json({ message: "Đã xóa lịch tiêm" });
  } catch (err) {
    return res.json({ code: 400, message: "Thất bại!" });
  }
};