import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import api from "../../libs/api";
import VaccineTimelineMom from "./VaccineTimeline/VaccineTimelineMom";
import VaccineTimelineBaby from "./VaccineTimeline/VaccineTimelineBaby";

export const VaccineScheduleCal = () => {
  const [method, setMethod] = useState("Mom");
  const [inputDate, setInputDate] = useState("");
  const [schedules, setSchedules] = useState([]);
  const [timeline, setTimeline] = useState(false);
  const [babyInfo, setBabyInfo] = useState({
    UserID: "",
    FullName: "",
    Gender: "",
    BirthDate: "",
  });

  const fetchSchedule = async () => {
    try {
      const res = await api.get("/schedule");

      setSchedules(res.filter((item) => item.TargetGroup === method));
    } catch (error) {
      console.error("Lỗi khi tải danh mục:", error);
      toast.error("Không thể tải danh mục!");
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, [method]);

  const calculateSchedule = () => {
    if (method === "Mom") {
      if (!inputDate.trim()) {
        alert("Chưa nhập ngày bắt đầu mang thai của mẹ");
      } else {
        setTimeline(true);
      }
    }
  }

  return (
    <div className="due-date-page" style={{ paddingTop: "100px" }}>
      <div className="header-section">
        <h2>Công cụ theo dõi lịch tiêm chủng cho mẹ và bé</h2>
        <p>
          Tiêm vaccine phòng bệnh cho mẹ bầu và trẻ sau sinh là việc rất quan trọng để con phát triển khỏe mạnh. Với công cụ này, bạn sẽ không bỏ lỡ bất kỳ mũi tiêm nào cho con yêu.
        </p>
      </div>

      <div className="due-box">
        <div className="method-tabs">
          <button
            className={method === "Mom" ? "active" : ""}
            onClick={() => setMethod("Mom")}
          >
            Lịch tiêm của mẹ bầu
          </button>
          <button
            className={method === "Baby" ? "active" : ""}
            onClick={() => setMethod("Baby")}
          >
            Lịch tiêm của bé sau sinh
          </button>
        </div>

        <div className="form-section">

          {method === "Mom" && (
            <>
              <div className="row g-4">
                <div className="col-12">
                  <label className="form-label">Ngày bắt đầu mang thai của mẹ</label>
                  <input
                    type="date"
                    className="form-control"
                    value={inputDate}
                    onChange={(e) => setInputDate(e.target.value)}
                  />
                </div>
                <div className="col-12">
                  <div>Chưa biết ngày mang thai? Tham khảo <Link to="/caldob">Công cụ tính ngày dự sinh</Link></div>
                </div>
              </div>
            </>
          )}

          {method === "Baby" && (
            <>
              <div className="row g-4">
                <div className="col-12">
                  <label className="form-label">Họ tên của bé</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Nhập họ tên của bé"
                    value={babyInfo.FullName}
                    onChange={(e) => setBabyInfo({ ...babyInfo, FullName: e.target.value })}
                  />
                </div>

                <div className="col-6">
                  <label className="form-label">Giới tính của bé</label>
                  <select
                    className="form-control"
                    value={babyInfo.Gender}
                    onChange={(e) => setBabyInfo({ ...babyInfo, Gender: e.target.value })}
                  >
                    <option value="">-- Chọn giới tính --</option>
                    <option value="Nam">Nam</option>
                    <option value="Nữ">Nữ</option>
                  </select>
                </div>

                <div className="col-6">
                  <label className="form-label">Ngày sinh của bé</label>
                  <input
                    type="date"
                    className="form-control"
                    value={babyInfo.BirthDate}
                    onChange={(e) => setBabyInfo({ ...babyInfo, BirthDate: e.target.value })}
                  />
                </div>
              </div>

            </>
          )}

          <button className="btn-calc" onClick={calculateSchedule}>
            Xem lịch
          </button>
        </div>
      </div>

      {timeline && method === "Mom" && (
        <VaccineTimelineMom schedules={schedules} inputDate={inputDate} />
      )}

      {timeline && method === "Baby" && (
        <VaccineTimelineBaby schedules={schedules} babyInfo={babyInfo} />
      )}
    </div>
  )
}