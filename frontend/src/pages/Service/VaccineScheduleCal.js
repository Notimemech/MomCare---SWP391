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
  const [openInfo, setOpenInfo] = useState([]);
  const [vaccines, setVaccines] = useState([]);

  const fetchVaccines = async () => {
    try {
      const res = await api.get("/vaccines?sort=asc");

      if (res?.code === 200) {
        setVaccines(res.data || []);
      }
    } catch (error) {
      toast.error("Không thể tải dữ liệu vaccine!");
    }
  };

  useEffect(() => {
    fetchVaccines();
  }, []);

  const toggleInfo = (key) => {
    if (openInfo.includes(key)) {
      setOpenInfo(openInfo.filter((item) => item !== key));
    } else {
      setOpenInfo([...openInfo, key]);
    }
  };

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
        <VaccineTimelineMom schedules={schedules} inputDate={inputDate} vaccines={vaccines}/>
      )}

      {timelineBaby && method === "Baby" && (
        <VaccineTimelineBaby schedules={schedules} babyInfo={babyInfo} vaccines={vaccines}/>
      )}

      {/*  Miễn trừ trách nhiệm */}
      <div className="disclaimer">
        <div className="disclaimer-icon">ℹ️</div>
        <div className="disclaimer-content">
          <h4>Miễn trừ trách nhiệm</h4>
          <p>
            Lịch tiêm chủng được khuyến nghị có thể thay đổi tùy thuộc vào nơi bạn sống, sức khỏe của bé và các loại vắc xin hiện có. Vui lòng tham khảo ý kiến với bác sĩ và trạm y tế phường của bạn để biết thêm thông tin.
          </p>
        </div>
      </div>

      {/*  Accordion thông tin chi tiết */}
      <div className="info-section">
        {/* mục 1 */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("method")}>
            <h4>Lịch tiêm chủng là gì?</h4>
            <span>{openInfo.includes("method") ? "-" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("method") ? "open" : ""}`}>
            <p>
              Lịch tiêm chủng được khuyến nghị có thể thay đổi tùy thuộc vào nơi bạn sống, sức khỏe của bé và các loại vắc xin hiện có. Vui lòng tham khảo ý kiến với bác sĩ và trạm y tế phường của bạn để biết thêm thông tin.
            </p>
          </div>
        </div>

        {/* mục 2 */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("signs")}>
            <h4>Điều gì sẽ xảy ra nếu trẻ bị lỡ mất một lần tiêm chủng?</h4>
            <span>{openInfo.includes("signs") ? "-" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("signs") ? "open" : ""}`}>
            <p>Lỡ một lần tiêm chủng sẽ gia tăng nguy cơ bé mắc phải các bệnh truyền nhiễm mà vắc-xin có thể giúp phòng ngừa. Trì hoãn việc tiêm chủng cũng sẽ tăng khả năng bé bị lây nhiễm. Thời gian trẻ không được miễn dịch càng lâu, nguy cơ trẻ bị phơi nhiễm và mắc bệnh càng cao.</p>
          </div>
        </div>

        {/* mục 3 */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("increase")}>
            <h4>Tại sao lịch tiêm chủng tại đây lại khác với lời khuyên của bác sĩ?</h4>
            <span>{openInfo.includes("increase") ? "-" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("increase") ? "open" : ""}`}>
            <p>
              Tùy thuộc vào nơi bạn sinh sống hoặc vào sức khỏe của bé, bác sĩ có thể đề xuất khung thời gian khác nhau cho các mũi tiêm chủng cho bé.
            </p>
          </div>
        </div>

        {/* mục 4 */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("safe")}>
            <h4>Các loại vắc-xin quan trọng nhất cho bé là gì?</h4>
            <span>{openInfo.includes("safe") ? "-" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("safe") ? "open" : ""}`}>
            <p>
              Khi bé được 1 đến 2 tháng tuổi, để phòng tránh mắc những bệnh truyền nhiễm nguy hiểm, bé cần được tiêm các loại vắc-xin sau giúp củng cố khả năng miễn dịch
            </p>
            <ul>
              <li>Vắc xin BCG</li>
              <li>Vắc xin viêm gan siêu vi B</li>
              <li>Vắc xin Rota virus</li>
              <li>Vắc xin phế cầu</li>
              <li>Vắc xin Bạch hầu - Ho gà - Uốn ván - Bại liệt - Viêm gan B</li>
              <li>Vắc xin Viêm màng não do vi khuẩn Hib</li>
            </ul>
          </div>
        </div>

        {/* mục 5 */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("sources")}>
            <h4>Nguồn tham khảo</h4>
            <span>{openInfo.includes("sources") ? "−" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("sources") ? "open" : ""}`}>
            <p>
              <b>Tham khảo từ:</b><br />
              https://www.who.int/health-topics/vaccines-and-immunization<br />
              https://vnvc.vn/thong-tin-san-pham-vac-xin/<br />
              https://vnvc.vn/lich-tiem-chung-day-du-nhat-cho-tre-theo-tung-thang-tuoi/<br />
              https://www.vinmec.com/vie/bai-viet/lich-tiem-chung-cho-tre-duoi-1-tuoi-theo-khuyen-cao-cua-who-vi<br />
              https://vnvc.vn/goi-vac-xin-danh-cho-phu-nu-chuan-bi-mang-thai/<br />
              https://www.vinmec.com/vie/bai-viet/lich-tiem-phong-cho-ba-bau-mang-thai-lan-dau-vi<br />
              https://www.vinmec.com/vie/bai-viet/lich-tiem-phong-cho-ba-bau-mang-thai-lan-2-vi<br />
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}