import React, { useEffect, useState } from "react";
// import "bootstrap/dist/css/bootstrap.min.css";
import { TbVaccine } from "react-icons/tb";
import { LuPlus } from "react-icons/lu";
import { CiBookmarkCheck } from "react-icons/ci";
import { MdCancel } from "react-icons/md";
import { MomSchedule } from "./Vaccine/MomSchedule";
import { BabySchedule } from "./Vaccine/BabySchedule";
import toast from "react-hot-toast";
import api from "../../../libs/api";

export const VaccineScheduleList = () => {
  const [vaccines, setVaccines] = useState([]);
  const [schedules, setSchedules] = useState([]);

  const [isMom, setMom] = useState(true);
  const [showBaby, setShowBaby] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [scheduleID, setScheduleID] = useState(0);

  const fetchVaccines = async () => {
    try {
      const res = await api.get("/vaccines?sort=asc");
      const dataFinal = res.data.filter(v => !v.IsDelete);

      if (res?.code === 200) {
        setVaccines(dataFinal);
      }
    } catch (error) {
      toast.error("Không thể tải dữ liệu vaccine!");
    }
  };

  useEffect(() => {
    fetchVaccines();
  }, []);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_URL}/schedule`)
      .then((res) => res.json())
      .then((result) => {
        setSchedules(result);
      });
  }, [schedules]);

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

  const handleCancel = () => {
    setIsEditing(false);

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

  const handleSubmit = async () => {
    // Kiểm tra hợp lệ
    if (!formData.VaccineID || !formData.TargetGroup || !formData.SuggestedDateDays) {
      toast.error("Vui lòng điền đủ thông tin lịch tiêm!");
      return;
    }

    if (isMom && !formData.AgeInWeeks) {
      toast.error("Vui lòng điền đủ thông tin lịch tiêm!");
      return;
    }

    if (!isMom && !formData.AgeInMonths) {
      toast.error("Vui lòng điền đủ thông tin lịch tiêm!");
      return;
    }

    if (isMom && (formData.AgeInWeeks < 0 || formData.AgeInWeeks > 42)) {
      toast.error("Tuần thai không hợp lệ");
      return;
    }

    if (!isMom && (formData.AgeInMonths < 0 || formData.AgeInMonths > 60)) {
      toast.error("Tháng tuổi không hợp lệ");
      return;
    }

    if (isMom && (formData.SuggestedDateDays < 0 || formData.SuggestedDateDays > 294)) {
      toast.error("Ngày tiêm đề xuất cho mẹ không hợp lệ");
      return;
    }

    if (!isMom && (formData.SuggestedDateDays < 0 || formData.SuggestedDateDays > 1826)) {
      toast.error("Ngày tiêm đề xuất cho bé không hợp lệ");
      return;
    }

    if (formData.DoseNumber < 1 || formData.TotalDose < 1) {
      toast.error("Mũi tiêm không hợp lệ");
      return;
    }

    if (formData.DoseNumber > formData.TotalDose) {
      toast.error("Số mũi tiêm không được lớn hơn tổng số mũi!");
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
        const res = await fetch(`${process.env.REACT_APP_API_URL}/schedule/${scheduleID}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(schedulePayload),
        });

        if (!res.ok) throw new Error("Cập nhật lịch tiêm thất bại!");

        // Cập nhật trong state
        setSchedules((prev) =>
          prev.map((s) => (s.ScheduleID === scheduleID ? schedulePayload : s))
        );

        toast.success("Cập nhật lịch tiêm thành công!");
        setIsEditing(false);

      } else {
        const res = await fetch(`${process.env.REACT_APP_API_URL}/schedule`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(schedulePayload),
        });

        if (!res.ok) throw new Error("Thêm lịch tiêm thất bại!");

        const newSchedule = await res.json();

        // Cập nhật state local
        setSchedules((prev) => [...prev, newSchedule]);

        toast.success("Thêm lịch tiêm thành công!");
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
      toast.success("Đã xảy ra lỗi khi lưu lịch tiêm!");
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
                placeholder="VD : 1"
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
                placeholder="VD : 1"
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
                <>
                  <button className="btn btn-primary d-flex align-items-center gap-2" onClick={handleSubmit}>
                    <CiBookmarkCheck /> Lưu lịch tiêm
                  </button>
                  <div className="d-flex align-items-center gap-2" style={{ cursor: "pointer" }} onClick={handleCancel}><MdCancel /> Hủy</div>
                </>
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
        <BabySchedule
          vaccines={vaccines}
          schedules={schedules}
          setSchedules={setSchedules}
          setFormData={setFormData}
          setIsEditing={setIsEditing}
          setScheduleID={setScheduleID}
          setMom={setMom}
        />
      ) : (
        <MomSchedule
          vaccines={vaccines}
          schedules={schedules}
          setSchedules={setSchedules}
          setFormData={setFormData}
          setIsEditing={setIsEditing}
          setScheduleID={setScheduleID}
          setMom={setMom}
        />
      )}

    </div>
  );
};