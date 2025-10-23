import React, { useState } from "react";
// import "bootstrap/dist/css/bootstrap.min.css";

export const VaccineScheduleList = () => {
  // 🧬 Fake Vaccine Data
  const [vaccines] = useState([
    { VaccineID: 1, VaccineName: "BCG" },
    { VaccineID: 2, VaccineName: "Viêm gan B" },
    { VaccineID: 3, VaccineName: "Bạch hầu - Ho gà - Uốn ván (DPT)" },
    { VaccineID: 4, VaccineName: "Bại liệt (OPV)" },
    { VaccineID: 5, VaccineName: "MMR (Sởi - Quai bị - Rubella)" },
  ]);

  // 💉 Fake Vaccine Schedule Data
  const [schedules, setSchedules] = useState([
    {
      ScheduleID: 1,
      VaccineID: 1,
      TargetGroup: "Baby",
      AgeInWeeks: null,
      AgeInMonths: 0,
      TotalDose: 1,
      DoseNumber: 1,
      SuggestedDateDays: 0,
    },
    {
      ScheduleID: 2,
      VaccineID: 2,
      TargetGroup: "Baby",
      AgeInWeeks: null,
      AgeInMonths: 1,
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
      SuggestedDateDays: null,
    },
  ]);

  // 📋 Form input state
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
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Add new schedule
  const handleAdd = () => {
    if (!formData.VaccineID || !formData.TargetGroup) {
      alert("Vui lòng chọn Vaccine và nhóm đối tượng!");
      return;
    }

    const newSchedule = {
      ScheduleID: schedules.length + 1,
      VaccineID: parseInt(formData.VaccineID),
      TargetGroup: formData.TargetGroup,
      AgeInWeeks: formData.AgeInWeeks ? parseInt(formData.AgeInWeeks) : null,
      AgeInMonths: formData.AgeInMonths ? parseInt(formData.AgeInMonths) : null,
      TotalDose: formData.TotalDose ? parseInt(formData.TotalDose) : 1,
      DoseNumber: formData.DoseNumber ? parseInt(formData.DoseNumber) : 1,
      SuggestedDateDays: formData.SuggestedDateDays
        ? parseInt(formData.SuggestedDateDays)
        : null,
    };

    setSchedules([...schedules, newSchedule]);
    setFormData({
      VaccineID: "",
      TargetGroup: "",
      AgeInWeeks: "",
      AgeInMonths: "",
      TotalDose: "",
      DoseNumber: "",
      SuggestedDateDays: "",
    });
  };

  // Delete schedule
  const handleDelete = (id) => {
    if (window.confirm("Xác nhận xóa lịch tiêm này?")) {
      setSchedules(schedules.filter((s) => s.ScheduleID !== id));
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4 text-primary">📅 Quản lý Lịch Tiêm Vaccine</h2>

      {/* --- Form thêm lịch --- */}
      <div className="card mb-4 shadow-sm">
        <div className="card-header bg-success text-white">
          🧩 Thiết lập lịch tiêm mới
        </div>
        <div className="card-body">
          <div className="row g-3 align-items-end">
            <div className="col-md-3">
              <label className="form-label">Vaccine</label>
              <select
                className="form-select"
                name="VaccineID"
                value={formData.VaccineID}
                onChange={handleChange}
              >
                <option value="">-- Chọn Vaccine --</option>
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
              >
                <option value="">-- Chọn --</option>
                <option value="Mom">Mom</option>
                <option value="Baby">Baby</option>
              </select>
            </div>

            <div className="col-md-2">
              <label className="form-label">Tuần thai</label>
              <input
                type="number"
                className="form-control"
                name="AgeInWeeks"
                value={formData.AgeInWeeks}
                onChange={handleChange}
                placeholder="VD: 28"
              />
            </div>

            {/* <div className="col-md-2">
              <label className="form-label">Tháng tuổi</label>
              <input
                type="number"
                className="form-control"
                name="AgeInMonths"
                value={formData.AgeInMonths}
                onChange={handleChange}
                placeholder="VD: 6"
              />
            </div> */}

            <div className="col-md-2">
              <label className="form-label">Tổng mũi</label>
              <input
                type="number"
                className="form-control"
                name="TotalDose"
                value={formData.TotalDose}
                onChange={handleChange}
                placeholder="1"
              />
            </div>

            <div className="col-md-2">
              <label className="form-label">Mũi số</label>
              <input
                type="number"
                className="form-control"
                name="DoseNumber"
                value={formData.DoseNumber}
                onChange={handleChange}
                placeholder="1"
              />
            </div>

            <div className="col-md-2">
              <label className="form-label">Ngày đề xuất</label>
              <input
                type="number"
                className="form-control"
                name="SuggestedDateDays"
                value={formData.SuggestedDateDays}
                onChange={handleChange}
                placeholder="VD: 30"
              />
            </div>

            <div className="col-md-1 text-end">
              <button className="btn btn-primary w-100" onClick={handleAdd}>
                Thêm
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* --- Danh sách lịch tiêm --- */}
      <div className="card shadow-sm">
        <div className="card-header bg-info text-white">📋 Danh sách lịch tiêm</div>
        <div className="card-body p-0">
          <table className="table table-striped mb-0">
            <thead className="table-info">
              <tr>
                <th>ID</th>
                <th>Vaccine</th>
                <th>Đối tượng</th>
                <th>Tuần thai</th>
                <th>Tháng tuổi</th>
                <th>Tổng mũi</th>
                <th>Mũi số</th>
                <th>Ngày đề xuất</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((s, index) => {
                const vaccine = vaccines.find((v) => v.VaccineID === s.VaccineID);
                return (
                  <tr key={s.ScheduleID}>
                    <td>{index + 1}</td>
                    <td>{vaccine?.VaccineName}</td>
                    <td>{s.TargetGroup}</td>
                    <td>{s.AgeInWeeks || "-"}</td>
                    <td>{s.AgeInMonths || "-"}</td>
                    <td>{s.TotalDose}</td>
                    <td>{s.DoseNumber}</td>
                    <td>{s.SuggestedDateDays || "-"}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(s.ScheduleID)}
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                );
              })}
              {schedules.length === 0 && (
                <tr>
                  <td colSpan="9" className="text-center text-muted py-3">
                    Chưa có lịch tiêm nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};