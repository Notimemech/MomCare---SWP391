const ScheduleModel = require("../models/scheduleModel")

// [GET] /api/schedule
module.exports.index = async (req, res) => {
  try {
    const schedules = await ScheduleModel.getAllSchedules();

    return res.json(schedules);
  } catch (err) {
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [GET] /api/schedule/:id
module.exports.getById = async (req, res) => {
  try {
    const schedule = await ScheduleModel.getScheduleById(req.params.id);
    if (!schedule) return res.status(404).json({ message: "Không tìm thấy lịch tiêm" });

    return res.json(schedule);
  } catch (err) {
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [POST] /api/schedule
module.exports.create = async (req, res) => {
  try {
    const newId = await ScheduleModel.createSchedule(req.body);
    
    const newSchedule = await ScheduleModel.getScheduleById(newId.ScheduleID);

    return res.json(newSchedule);
  } catch (err) {
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [PUT] /api/schedule/:id
module.exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    await ScheduleModel.updateSchedule(id, req.body);
    const updated = await ScheduleModel.getScheduleById(id);

    return res.json(updated);
  } catch (err) {
    return res.json({ code: 400, message: "Thất bại!" });
  }
};

// [DELETE] /api/schedule/:id
module.exports.delete = async (req, res) => {
  try {
    await ScheduleModel.deleteSchedule(req.params.id);

    return res.json({ message: "Đã xóa lịch tiêm" });
  } catch (err) {
    return res.json({ code: 400, message: "Thất bại!" });
  }
};