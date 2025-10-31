const RecordModel = require("../models/recordModel")

// [GET] /api/record/mom/:id
module.exports.getByMomId = async (req, res) => {
  try {
    const record = await RecordModel.getRecordsByMomId(req.params.id);
    if (!record) return res.status(404).json({ message: "Không tìm thấy lịch sử tiêm của mẹ" });

    return res.json(record);
  } catch (err) {
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [GET] /api/record/baby/:id
module.exports.getByBabyId = async (req, res) => {
  try {
    const record = await RecordModel.getRecordsByBabyId(req.params.id);
    if (!record) return res.status(404).json({ message: "Không tìm thấy lịch sử tiêm của bé" });

    return res.json(record);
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