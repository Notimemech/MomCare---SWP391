import React, { useState } from "react";
// import "bootstrap/dist/css/bootstrap.min.css";
import { TbVaccine } from "react-icons/tb";
import { LuClipboardList } from "react-icons/lu";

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

  const [isMom, setMom] = useState(true);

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
    <div className="container mt-4" style={{ paddingTop: "100px" }}>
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
                  required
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
                  required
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
                required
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
                required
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
                  required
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
                  required
                />
              </div>
            )}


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
        <div className="card-header bg-info text-white">
          <div style={{ display: "flex", gap: "10px", alignItems: "center", justifyContent: "center" }}>
            <LuClipboardList />
            <span>Danh sách lịch tiêm</span>
          </div>
        </div>
        <div className="card-body p-0">
          <table className="table mb-0">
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
              {[...schedules]
                .sort((a, b) => a.SuggestedDateDays - b.SuggestedDateDays)
                .map((s, index) => {
                  const vaccine = vaccines.find((v) => v.VaccineID === s.VaccineID);

                  function addDays(daysToAdd) {
                    const result = new Date();
                    result.setDate(result.getDate() + daysToAdd);

                    const day = String(result.getDate()).padStart(2, '0');
                    const month = String(result.getMonth() + 1).padStart(2, '0');
                    const year = result.getFullYear();

                    return `${day}/${month}/${year}`;
                  }


                  return (
                    <tr key={s.ScheduleID}>
                      <td>{index + 1}</td>
                      <td>{vaccine?.VaccineName}</td>
                      <td>{s.TargetGroup === "Mom" ? "Mẹ bầu" : "Bé sau sinh"}</td>
                      <td>{s.AgeInWeeks || "-"}</td>
                      <td>{s.AgeInMonths || "-"}</td>
                      <td>{s.TotalDose}</td>
                      <td>{s.DoseNumber}</td>
                      {/* <td>{s.SuggestedDateDays || "-"}</td> */}
                      <td>{addDays(s.SuggestedDateDays) || "-"}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-danger text-white"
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