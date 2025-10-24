import React, { useState } from "react";
// import "bootstrap/dist/css/bootstrap.min.css";
import { TbVaccine } from "react-icons/tb";
import { LuPlus } from "react-icons/lu";
import { CiBookmarkCheck } from "react-icons/ci";
import { MomSchedule } from "./Vaccine/MomSchedule";
import { BabySchedule } from "./Vaccine/BabySchedule";

export const VaccineScheduleList = () => {
  // Fake Vaccine Data
  const [vaccines] = useState([
    { VaccineID: 1, VaccineName: "BCG" },
    { VaccineID: 2, VaccineName: "Viêm gan B" },
    { VaccineID: 3, VaccineName: "Bạch hầu - Ho gà - Uốn ván (DPT)" },
    { VaccineID: 4, VaccineName: "Bại liệt (OPV)" },
    { VaccineID: 5, VaccineName: "MMR (Sởi - Quai bị - Rubella)" },
  ]);

  // Fake Vaccine Schedule Data
  const [schedules, setSchedules] = useState([
    {
      ScheduleID: 1,
      VaccineID: 1,
      TargetGroup: "Baby",
      AgeInWeeks: null,
      AgeInMonths: 2,
      TotalDose: 1,
      DoseNumber: 1,
      SuggestedDateDays: 10,
    },
    {
      ScheduleID: 2,
      VaccineID: 2,
      TargetGroup: "Baby",
      AgeInWeeks: null,
      AgeInMonths: 3,
      TotalDose: 3,
      DoseNumber: 2,
      SuggestedDateDays: 30,
    },
    {
      ScheduleID: 3,
      VaccineID: 3,
      TargetGroup: "Mom",
      AgeInWeeks: 32,
      AgeInMonths: null,
      TotalDose: 2,
      DoseNumber: 1,
      SuggestedDateDays: 20,
    },
    {
      ScheduleID: 4,
      VaccineID: 4,
      TargetGroup: "Mom",
      AgeInWeeks: 39,
      AgeInMonths: null,
      TotalDose: 2,
      DoseNumber: 1,
      SuggestedDateDays: 50,
    },
  ]);

  const [isMom, setMom] = useState(true);
  const [showBaby, setShowBaby] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Form input state
  const [formData, setFormData] = useState({
    VaccineID: "",
    TargetGroup: "",
    AgeInWeeks: "",
    AgeInMonths: "",
    TotalDose: "",
    DoseNumber: "",
    SuggestedDateDays: "",
  });

  // Handle form change
  const handleChange = (e) => {
    if (e.target.value === "Mom") {
      setMom(true);
    }
    if (e.target.value === "Baby") {
      setMom(false);
    }

    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    // Kiểm tra hợp lệ
    if (!formData.VaccineID || !formData.TargetGroup || !formData.SuggestedDateDays) {
      alert("Vui lòng điền đủ thông tin lịch tiêm!");
      return;
    }

    if (isMom && !formData.AgeInWeeks) {
      alert("Vui lòng điền đủ thông tin lịch tiêm!");
      return;
    }

    if (!isMom && !formData.AgeInMonths) {
      alert("Vui lòng điền đủ thông tin lịch tiêm!");
      return;
    }

    // Chuẩn hóa dữ liệu gửi đi
    const schedulePayload = {
      VaccineID: parseInt(formData.VaccineID),
      TargetGroup: formData.TargetGroup,
      AgeInWeeks: formData.AgeInWeeks ? parseInt(formData.AgeInWeeks) : null,
      AgeInMonths: formData.AgeInMonths ? parseInt(formData.AgeInMonths) : null,
      TotalDose: formData.TotalDose ? parseInt(formData.TotalDose) : 1,
      DoseNumber: formData.DoseNumber ? parseInt(formData.DoseNumber) : 1,
      SuggestedDateDays: formData.SuggestedDateDays ? parseInt(formData.SuggestedDateDays) : null,
    };

    try {
      if (isEditing) {
        const res = await fetch(`http://localhost:5000/api/schedule/${schedulePayload.ScheduleID}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(schedulePayload),
        });

        if (!res.ok) throw new Error("Cập nhật lịch tiêm thất bại!");

        // Cập nhật trong state
        setSchedules((prev) =>
          prev.map((s) => (s.ScheduleID === schedulePayload.ScheduleID ? schedulePayload : s))
        );

        alert("Cập nhật lịch tiêm thành công!");
        setIsEditing(false);

      } else {
        const res = await fetch("http://localhost:5000/api/schedule", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(schedulePayload),
        });

        if (!res.ok) throw new Error("Thêm lịch tiêm thất bại!");

        const newSchedule = await res.json();

        // Cập nhật state local
        setSchedules((prev) => [...prev, newSchedule]);

        alert("Thêm lịch tiêm thành công!");
      }

      // Reset form
      setFormData({
        VaccineID: "",
        TargetGroup: "",
        AgeInWeeks: "",
        AgeInMonths: "",
        TotalDose: "",
        DoseNumber: "",
        SuggestedDateDays: "",
      });

    } catch (error) {
      console.error(error);
      alert(error.message || "Đã xảy ra lỗi khi lưu lịch tiêm!");
    }
  };


  return (
    <div className="table-responsive scrollbar mt-4">
      {/* --- Form thêm lịch --- */}
      <div className="card mb-4 shadow-sm">
        <div className="card-header bg-success text-white">
          <div style={{ display: "flex", gap: "10px", alignItems: "center", justifyContent: "center" }}>
            <TbVaccine />
            <span>Thiết lập lịch tiêm mới</span>
          </div>

        </div>
        <div className="card-body">
          <div className="row g-3 align-items-center">
            <div className="col-md-4">
              <label className="form-label">Vaccine</label>
              <select
                className="form-select"
                name="VaccineID"
                value={formData.VaccineID}
                onChange={handleChange}
                required
              >
                <option value="" className="text-center">-- Chọn Vaccine --</option>
                {vaccines.map((v) => (
                  <option key={v.VaccineID} value={v.VaccineID}>
                    {v.VaccineName}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-2">
              <label className="form-label">Đối tượng</label>
              <select
                className="form-select"
                name="TargetGroup"
                value={formData.TargetGroup}
                onChange={handleChange}
                required
              >
                <option value="" className="text-center">-- Chọn --</option>
                <option value="Mom">Mẹ bầu</option>
                <option value="Baby">Bé sau sinh</option>
              </select>
            </div>

            <div className="col-md-6"></div>

            {isMom ? (
              <div className="col-md-3">
                <label className="form-label">Tuần thai</label>
                <input
                  type="number"
                  className="form-control"
                  name="AgeInWeeks"
                  value={formData.AgeInWeeks}
                  onChange={handleChange}
                  placeholder="VD : Tuần thai thứ 28"
                  min={1}
                  max={42}
                />
              </div>
            ) : (
              <div className="col-md-3">
                <label className="form-label">Tháng tuổi</label>
                <input
                  type="number"
                  className="form-control"
                  name="AgeInMonths"
                  value={formData.AgeInMonths}
                  onChange={handleChange}
                  placeholder="VD : Tháng thứ 6"
                  min={1}
                />
              </div>
            )}

            <div className="col-md-2">
              <label className="form-label">Tổng mũi</label>
              <input
                type="number"
                className="form-control"
                name="TotalDose"
                value={formData.TotalDose}
                onChange={handleChange}
                placeholder="1"
                min={1}
              />
            </div>

            <div className="col-md-1">
              <label className="form-label">Mũi số</label>
              <input
                type="number"
                className="form-control"
                name="DoseNumber"
                value={formData.DoseNumber}
                onChange={handleChange}
                placeholder="1"
                min={1}
              />
            </div>

            {isMom ? (
              <div className="col-md-6">
                <label className="form-label">Ngày đề xuất (Bao nhiêu ngày kể từ ngày mang thai)</label>
                <input
                  type="number"
                  className="form-control"
                  name="SuggestedDateDays"
                  value={formData.SuggestedDateDays}
                  onChange={handleChange}
                  placeholder="VD : 30 ngày kể từ ngày mang thai"
                  min={1}
                />
              </div>
            ) : (
              <div className="col-md-6">
                <label className="form-label">Ngày đề xuất (Bao nhiêu ngày kể từ ngày sinh)</label>
                <input
                  type="number"
                  className="form-control"
                  name="SuggestedDateDays"
                  value={formData.SuggestedDateDays}
                  onChange={handleChange}
                  placeholder="VD : 30 ngày ngày kể từ ngày sinh"
                  min={1}
                />
              </div>
            )}

            <div className="d-flex gap-2">
              {isEditing ? (
                <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleSubmit}>
                  <CiBookmarkCheck /> Lưu lịch tiêm
                </button>
              ) : (
                <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleSubmit}>
                  <LuPlus /> Thêm lịch tiêm
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="d-flex gap-2" style={{ marginBottom: "30px" }}>
        <button
          className="btn btn-outline-secondary"
          onClick={() => setShowBaby(!showBaby)}
        >
          {showBaby ? "Xem lịch tiêm của mẹ" : "Xem lịch tiêm của bé"}
        </button>
      </div>

      {showBaby ? (
        <BabySchedule vaccines={vaccines} schedules={schedules} setSchedules={setSchedules} setFormData={setFormData} setIsEditing={setIsEditing} />
      ) : (
        <MomSchedule vaccines={vaccines} schedules={schedules} setSchedules={setSchedules} setFormData={setFormData} setIsEditing={setIsEditing} />
      )}

    </div>
  );
};