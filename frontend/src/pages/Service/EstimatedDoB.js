import React, { useState } from "react";
import { format, addDays, parseISO, differenceInWeeks } from "date-fns";
import { useAuth } from "../../hooks/useAuth";
export const EstimateDoB = () => {
  const [method, setMethod] = useState("period"); // period | conception | ivf
  const [inputDate, setInputDate] = useState("");
  const [cycleLength, setCycleLength] = useState(28);
  const [result, setResult] = useState(null);
  const [pregnancyWeeks, setPregnancyWeeks] = useState(null);
  const [openInfo, setOpenInfo] = useState([]);
  const [embryoAge, setEmbryoAge] = useState(3);
  const {infoUser} = useAuth();
  // Cho phép mở nhiều phần accordion
  const toggleInfo = (id) => {
    setOpenInfo((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  //  Hàm tính ngày dự sinh + lưu DB
  const calculateDueDate = async () => {
    if (!inputDate) return;
    const date = parseISO(inputDate);
    let dueDate;

    switch (method) {
      case "period":
        // Ngày dự sinh = ngày đầu kỳ kinh cuối + 280 ngày
        dueDate = addDays(date, 280 - (28 - cycleLength));
        break;
      case "conception":
        // Ngày dự sinh = ngày thụ thai + 266 ngày
        dueDate = addDays(date, 266);
        break;
      case "ivf":
        // IVF = ngày chuyển phôi + (266 - tuổi phôi)
        dueDate = addDays(date, 266 - embryoAge);
        break;
      default:
        return;
    }

    // Định dạng kết quả để hiển thị
    const formattedDueDate = format(dueDate, "dd/MM/yyyy");
    setResult(formattedDueDate);

    // Tính số tuần thai hiện tại
    const now = new Date();
    let weeks = differenceInWeeks(now, date);
    if (weeks < 0) weeks = 0;
    setPregnancyWeeks(weeks);

    //  Gửi dữ liệu lên backend để lưu
    try {
      const response = await fetch("http://localhost:5000/api/profile/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
    UserID: infoUser?.UserID,
    PregnancyStartDate: format(date, "yyyy-MM-dd"),
    DueDate: format(dueDate, "yyyy-MM-dd"),
    CurrentStage: `Tuần thứ ${weeks}`,
  }),
});


      const data = await response.json();
      console.log(" Lưu profile:", data);
      alert(data.message || "Lưu thông tin thai kỳ thành công!");
    } catch (error) {
      console.error(" Lỗi khi gửi dữ liệu:", error);
      alert("Không thể lưu thông tin thai kỳ!");
    }
  };

  return (
    <div className="due-date-page" style={{ paddingTop: "100px" }}>
      <div className="header-section">
        <h2>Công cụ tính ngày dự sinh</h2>
        <p>
          Hãy sử dụng công cụ này để ước tính ngày dự sinh của bạn.
          Kết quả chỉ mang tính chất tham khảo — hầu hết mẹ bầu sinh trong vòng
          một tuần trước hoặc sau ngày này.
        </p>
      </div>

      <div className="due-box">
        <h3>Phương pháp tính toán</h3>
        <div className="method-tabs">
          <button
            className={method === "period" ? "active" : ""}
            onClick={() => setMethod("period")}
          >
            Kỳ kinh nguyệt cuối
          </button>
          <button
            className={method === "conception" ? "active" : ""}
            onClick={() => setMethod("conception")}
          >
            Ngày thụ thai
          </button>
          <button
            className={method === "ivf" ? "active" : ""}
            onClick={() => setMethod("ivf")}
          >
            Thụ tinh ống nghiệm (IVF)
          </button>
        </div>

        <div className="form-section">
          <label>
            {method === "period"
              ? "Ngày đầu tiên của kỳ kinh gần nhất"
              : method === "conception"
              ? "Ngày thụ thai"
              : "Ngày chuyển phôi"}
          </label>
          <input
            type="date"
            value={inputDate}
            onChange={(e) => setInputDate(e.target.value)}
          />

          {/* Radio chọn 3 hoặc 5 ngày chuyển phôi */}
          {method === "ivf" && (
            <div className="embryo-select">
              <label>
                <input
                  type="radio"
                  name="embryo"
                  value="3"
                  checked={embryoAge === 3}
                  onChange={() => setEmbryoAge(3)}
                />
                3 - Ngày chuyển phôi
              </label>
              <label>
                <input
                  type="radio"
                  name="embryo"
                  value="5"
                  checked={embryoAge === 5}
                  onChange={() => setEmbryoAge(5)}
                />
                5 - Ngày chuyển phôi  
              </label>
            </div>
          )}

          {method === "period" && (
            <>
              <label>Độ dài chu kỳ kinh nguyệt</label>
              <input
                type="number"
                min="20"
                max="40"
                value={cycleLength}
                onChange={(e) => setCycleLength(Number(e.target.value))}
              />
            </>
          )}

          <button className="btn-calc" onClick={calculateDueDate}>
            Tính ngay
          </button>

          {/*  Phần hiển thị kết quả  */}
          {result && (
            <div className="result-box congrat-section">
              <h3>Xin chúc mừng!</h3>
              <p>
                <strong>Bạn đã mang thai </strong>
                <span className="highlight">
                  {pregnancyWeeks ? `${pregnancyWeeks} tuần` : "1 tuần"}
                </span>
              </p>
              <p>Ngày dự sinh của bạn là</p>
              <h4 className="due-date-text">{result}</h4>
            </div>
          )}
        </div>
      </div>

      {/* Thông tin chi tiết */}
      <div className="info-section">
        <h3>ℹ️ Thông tin chi tiết</h3>

        {/* Accordion: kỳ kinh nguyệt */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("period")}>
            <h4>Kỳ kinh nguyệt cuối</h4>
            <span>{openInfo.includes("period") ? "−" : "+"}</span>
          </div>
          {openInfo.includes("period") && (
            <div className="info-body open">
              <p>
                Hầu hết các trường hợp mang thai kéo dài khoảng 40 tuần...
                (phần mô tả giữ nguyên như bạn đã có)
              </p>
            </div>
          )}
        </div>

        {/* Accordion: ngày thụ thai */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("conception")}>
            <h4>Ngày thụ thai</h4>
            <span>{openInfo.includes("conception") ? "−" : "+"}</span>
          </div>
          {openInfo.includes("conception") && (
            <div className="info-body open">
              <p>Phần mô tả về cách tính ngày thụ thai...</p>
            </div>
          )}
        </div>

        {/* Accordion: IVF */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("ivf")}>
            <h4>Thụ tinh trong ống nghiệm (IVF)</h4>
            <span>{openInfo.includes("ivf") ? "−" : "+"}</span>
          </div>
          {openInfo.includes("ivf") && (
            <div className="info-body open">
              <p>Phần mô tả về cách tính IVF...</p>
            </div>
          )}
        </div>

        {/* Accordion: nguồn tham khảo */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("sources")}>
            <h4>Nguồn tham khảo</h4>
            <span>{openInfo.includes("sources") ? "−" : "+"}</span>
          </div>
          {openInfo.includes("sources") && (
            <div className="info-body open">
              <p>
                <b>Tham khảo từ:</b>
                <br />
                https://tamanhhospital.vn/cach-tinh-ngay-du-sinh/
                <br />
                https://www.vinmec.com/vie/bai-viet/cach-tinh-tuoi-thai-khi-thu-tinh-trong-ong-nghiem-ivf-vi
              </p>
            </div>
          )}
        </div>

        <div className="note">
          Kết quả chỉ mang tính tham khảo. Hãy tham khảo ý kiến bác sĩ để có tư vấn chính xác nhất.
        </div>
      </div>
    </div>
  );
};
