import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import api from "../../libs/api";
import VaccineTimelineMom from "./VaccineTimeline/VaccineTimelineMom";
import VaccineTimelineBaby from "./VaccineTimeline/VaccineTimelineBaby";
import { useAuth } from "../../hooks/useAuth";
import { LuTrash2 } from "react-icons/lu";
import { GrView } from "react-icons/gr";

export const VaccineScheduleCal = () => {
  const [method, setMethod] = useState("Mom");
  const [inputDate, setInputDate] = useState("");
  const [schedules, setSchedules] = useState([]);
  const [timelineMom, setTimelineMom] = useState(false);
  const [timelineBaby, setTimelineBaby] = useState(false);
  const [babyInfo, setBabyInfo] = useState({
    UserID: "",
    BabyID: "",
    FullName: "",
    Gender: "",
    BirthDate: "",
  });
  const [listBaby, setListBaby] = useState([]);
  const { infoUser } = useAuth();

  const fetchSchedule = async () => {
    try {
      const res = await api.get("/schedule");

      setSchedules(res.filter((item) => item.TargetGroup === method));
    } catch (error) {
      console.error("Lỗi khi tải danh mục:", error);
      toast.error("Không thể tải danh mục!");
    }
  };

  const fetchBabys = async () => {
    try {
      if (infoUser?.UserID) {
        const res = await api.get(`/baby/${infoUser?.UserID}`);
        console.log(res);

        if (res.length !== 0) {
          setListBaby(res);
        } else {
          setListBaby([]);
        }
      }
    } catch (error) {
      alert("Không thể tải danh sách các bé!");
    }
  };

  useEffect(() => {
    fetchSchedule();
    fetchBabys();
  }, [method]);

  const calculateSchedule = async () => {
    if (method === "Mom") {
      if (!inputDate.trim()) {
        alert("Chưa nhập ngày bắt đầu mang thai của mẹ");
      } else {
        setTimelineMom(true);
        setTimelineBaby(false);
      }
    }

    if (method === "Baby") {
      if (!babyInfo) {
        alert("Chưa nhập thông tin của bé");
      } else {
        setTimelineBaby(true);
        setTimelineMom(false);
        const finalData = {
          ...babyInfo,
          UserID: infoUser?.UserID
        }
        await api.post("/baby", finalData);
        fetchBabys();
      }
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return "";

    // Nếu date dạng ISO (từ SQL Server hoặc API)
    if (dateString.includes("T")) {
      try {
        return new Date(dateString).toISOString().split("T")[0]; // yyyy-MM-dd
      } catch {
        return "";
      }
    }

    // Nếu dạng dd/mm/yyyy
    if (dateString.includes("/")) {
      const [day, month, year] = dateString.split("/").map(Number);
      const date = new Date(year, month - 1, day);
      if (isNaN(date)) return "";
      return date.toISOString().split("T")[0];
    }

    // Nếu dạng yyyy-MM-dd (đã chuẩn)
    return dateString;
  };

  // Hàm chuyển ngược từ ISO -> dd/mm/yyyy (hiển thị cho người dùng)
  const formatDateToDMY = (dateString) => {
    if (!dateString) return "";

    try {
      const date = new Date(dateString);
      if (isNaN(date)) return "";

      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch {
      return "";
    }
  };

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
                    value={inputDate ?? ""}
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
                    value={babyInfo?.FullName ?? ""}
                    onChange={(e) => setBabyInfo({ ...babyInfo, FullName: e.target.value })}
                  />
                </div>

                <div className="col-6">
                  <label className="form-label">Giới tính của bé</label>
                  <select
                    className="form-control"
                    value={babyInfo?.Gender ?? ""}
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
                    value={babyInfo?.BirthDate ? formatDate(babyInfo.BirthDate) : ""}
                    onChange={(e) => setBabyInfo({ ...babyInfo, BirthDate: e.target.value })}
                  />
                </div>
              </div>
            </>
          )}

          <button className="btn-calc" onClick={calculateSchedule}>
            {method === "Mom" ? "Xem lịch" : "Thêm lịch"}
          </button>
        </div>
      </div>

      {method === "Baby" && (
        <>
          {listBaby.length === 0 ? (
            <p className="text-center text-muted" style={{ paddingTop: "50px" }}>Chưa có thông tin em bé nào.</p>
          ) : (
            <div className="list-group">
              <h3 className="text-center" style={{ paddingTop: "50px" }}>Lịch sử tra cứu</h3>
              {listBaby.map((baby) => (
                <div
                  key={baby.BabyID}
                  className="list-group-item d-flex align-items-center"
                  style={{ gap: "10px", borderRadius: "10px" }}
                >
                  <div style={{ width: "400px" }}>
                    <h6 className="mb-1 fw-bold">{baby.FullName}</h6>
                    <small className="text-muted">
                      Giới tính: {baby.Gender} • Ngày sinh: {formatDateToDMY(baby.BirthDate)}
                    </small>
                  </div>
                  <button
                    className="btn btn-sm"
                    onClick={() => {
                      setBabyInfo({
                        UserID: baby.UserID ?? "",
                        BabyID: baby.BabyID ?? "",
                        FullName: baby.FullName ?? "",
                        Gender: baby.Gender ?? "",
                        BirthDate: baby.BirthDate ?? "",
                      });
                      setTimelineBaby(true);
                    }}
                  >
                    <GrView size={18} />
                  </button>
                  <button
                    className="btn btn-sm"
                    onClick={async () => {
                      if (window.confirm("Bạn có chắc muốn xóa em bé này không?")) {
                        await api.delete(`/baby/${baby.BabyID}`);
                        setBabyInfo({
                          UserID: "",
                          BabyID: "",
                          FullName: "",
                          Gender: "",
                          BirthDate: "",
                        });
                        setTimelineBaby(false);
                        fetchBabys();
                      }
                    }}
                  >
                    <LuTrash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {timelineMom && method === "Mom" && (
        <VaccineTimelineMom schedules={schedules} inputDate={inputDate} />
      )}

      {timelineBaby && method === "Baby" && (
        <VaccineTimelineBaby schedules={schedules} babyInfo={babyInfo} />
      )}
    </div>
  )
}