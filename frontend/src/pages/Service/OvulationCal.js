import React, { useState } from "react";
import { format, addDays, parseISO } from "date-fns";
import { Footer } from "../../components/Footer/Footer";
import { Header } from "../../components/Header/Header";

export const OvulationCal = () => {
  const [tab, setTab] = useState("cycle"); // cycle | chance | avoid
  const [lmp, setLmp] = useState("");
  const [cycleLength, setCycleLength] = useState(28);
  const [periodLength, setPeriodLength] = useState(6);
  const [result, setResult] = useState(null);

  const [ovulationInput, setOvulationInput] = useState("");
  const [chanceCalendar, setChanceCalendar] = useState([]);
  const [avoidCalendar, setAvoidCalendar] = useState([]);
  const [openInfo, setOpenInfo] = useState([]);

  const toggleInfo = (key) => {
    if (openInfo.includes(key)) {
      setOpenInfo(openInfo.filter((item) => item !== key));
    } else {
      setOpenInfo([...openInfo, key]);
    }
  };

  //  Hàm tính ngày rụng trứng từ kỳ kinh
  const calculateOvulation = () => {
    if (!lmp) {
      alert("Vui lòng nhập ngày đầu tiên của kỳ kinh gần nhất!");
      return;
    }

    const lmpDate = parseISO(lmp);
    const today = new Date();
    if (lmpDate > today) {
      alert("Ngày bạn chọn không hợp lệ! Vui lòng chọn ngày không vượt quá hôm nay.");
      return;
    }

    if (cycleLength < 20 || cycleLength > 40) {
      alert("Chu kỳ kinh nguyệt phải nằm trong khoảng 20 - 40 ngày!");
      return;
    }

    if (periodLength < 3 || periodLength > 10) {
      alert("Số ngày hành kinh phải nằm trong khoảng 3 - 10 ngày!");
      return;
    }

    const ovulationDate = addDays(lmpDate, cycleLength - 14);
    const fertileStart = addDays(ovulationDate, -5);
    const fertileEnd = addDays(ovulationDate, 1);
    const nextPeriod = addDays(lmpDate, cycleLength);

    setResult({
      ovulation: format(ovulationDate, "dd/MM/yyyy"),
      fertileStart: format(fertileStart, "dd/MM/yyyy"),
      fertileEnd: format(fertileEnd, "dd/MM/yyyy"),
      nextPeriod: format(nextPeriod, "dd/MM/yyyy"),
    });
  };

  //  Sinh dữ liệu gom nhóm
  const generateCalendar = (ovulationDate, mode = "chance") => {
    const temp = [];
    for (let i = -5; i <= 10; i++) {
      const date = addDays(ovulationDate, i);
      const formatted = format(date, "yyyy-MM-dd");
      let status = "";
      let chance = 1;

      if (mode === "chance") {
        switch (true) {
          case i < -1 && i >= -5:
            status = "Ngày dễ thụ thai";
            chance = 20 + (5 + i) * 5;
            break;
          case i === -1:
            status = "Cơ hội cao";
            chance = 35;
            break;
          case i === 0:
            status = "Ngày rụng trứng";
            chance = 40;
            break;
          case i > 0 && i < 5:
            status = "Thời kỳ ít thụ thai";
            chance = 5;
            break;
          default:
            status = "Ngoài chu kỳ";
            chance = 1;
            break;
        }
      } else if (mode === "avoid") {
        switch (true) {
          case i < -1 && i >= -5:
            status = "Thời kỳ nguy hiểm (không an toàn)";
            chance = 80;
            break;
          case i === -1:
          case i === 0:
            status = "Rất nguy hiểm";
            chance = 95;
            break;
          case i > 0 && i < 5:
            status = "Nguy cơ thấp";
            chance = 30;
            break;
          default:
            status = "An toàn";
            chance = 5;
            break;
        }
      }

      temp.push({ date: formatted, status, chance });
    }

    // Gom nhóm liên tiếp cùng trạng thái
    const merged = [];
    let groupStart = temp[0];
    for (let i = 1; i <= temp.length; i++) {
      const prev = temp[i - 1];
      const current = temp[i];
      if (!current || current.status !== prev.status || current.chance !== prev.chance) {
        merged.push({
          start: groupStart.date,
          end: prev.date,
          status: prev.status,
          chance: prev.chance,
        });
        groupStart = current;
      }
    }

    if (mode === "chance") setChanceCalendar(merged);
    else setAvoidCalendar(merged);
  };

  //  Tính cơ hội thụ thai
  const calculateChance = () => {
    if (!ovulationInput) {
      alert("Vui lòng chọn ngày rụng trứng dự kiến!");
      return;
    }

    const ovulationDate = parseISO(ovulationInput);
    if (ovulationDate > new Date()) {
      alert("Ngày rụng trứng dự kiến không thể là ngày trong tương lai!");
      return;
    }

    generateCalendar(ovulationDate, "chance");
  };

  //  Tính cơ hội tránh thai
  const calculateAvoid = () => {
    if (!ovulationInput) {
      alert("Vui lòng chọn ngày rụng trứng dự kiến!");
      return;
    }

    const ovulationDate = parseISO(ovulationInput);
    if (ovulationDate > new Date()) {
      alert("Ngày rụng trứng dự kiến không thể là ngày trong tương lai!");
      return;
    }

    generateCalendar(ovulationDate, "avoid");
  };

  return (
    <>
      <Header />
      <div className="ovulation-page" style={{ paddingTop: "100px" }}>
        <div className="header-section">
          <h2>Tính ngày rụng trứng • Thụ thai • Tránh thai</h2>
          <p>
            Theo dõi chu kỳ kinh nguyệt của bạn, xác định những ngày dễ thụ thai nhất để tăng cơ hội thụ thai hoặc áp dụng biện pháp tránh thai.
          </p>
        </div>

        <div className="ovulation-box">
          <h3 className="box-title">Mục đích</h3>
          <div className="purpose-tabs">
            <button className={tab === "cycle" ? "active" : ""} onClick={() => setTab("cycle")}>
              Theo dõi chu kỳ kinh
            </button>
            <button className={tab === "chance" ? "active" : ""} onClick={() => setTab("chance")}>
              Cơ hội thụ thai
            </button>
            <button className={tab === "avoid" ? "active" : ""} onClick={() => setTab("avoid")}>
              Cơ hội tránh thai
            </button>
          </div>

          {/* --- TAB 1: Theo dõi chu kỳ kinh --- */}
          {tab === "cycle" && (
            <div className="form-section">
              <label>Ngày đầu tiên của kỳ kinh gần nhất</label>
              <input
                type="date"
                value={lmp}
                max={new Date().toISOString().split("T")[0]} //  Không cho chọn ngày tương lai
                onChange={(e) => setLmp(e.target.value)}
              />

              <label>Độ dài chu kỳ kinh nguyệt (ngày)</label>
              <input
                type="number"
                value={cycleLength}
                onChange={(e) => setCycleLength(Number(e.target.value))}
                min="20"
                max="40"
              />

              <label>Số ngày hành kinh (ngày)</label>
              <input
                type="number"
                value={periodLength}
                onChange={(e) => setPeriodLength(Number(e.target.value))}
                min="3"
                max="10"
              />

              <button className="btn-calc" onClick={calculateOvulation}>
                Tính ngay
              </button>

              {result && (
                <div className="result-section">
                  <h4>Kết quả dự kiến</h4>
                  <p>🌸 Ngày rụng trứng: <b>{result.ovulation}</b></p>
                  <p>🌿 Cửa sổ thụ thai: <b>{result.fertileStart}</b> – <b>{result.fertileEnd}</b></p>
                  <p>📅 Kỳ kinh tiếp theo: <b>{result.nextPeriod}</b></p>
                </div>
              )}
            </div>
          )}

          {/* --- TAB 2: Cơ hội thụ thai --- */}
          {tab === "chance" && (
            <div className="form-section">
              <label>Ngày rụng trứng dự kiến</label>
              <input
                type="date"
                value={ovulationInput}
                max={new Date().toISOString().split("T")[0]} //  Không cho chọn ngày tương lai
                onChange={(e) => setOvulationInput(e.target.value)}
              />

              <button className="btn-calc" onClick={calculateChance}>
                Tính cơ hội thụ thai
              </button>

              {chanceCalendar.length > 0 && (
                <div className="fertility-result">
                  <h3>🌼 Kết quả cơ hội thụ thai</h3>
                  <div className="chance-table">
                    <div className="table-header">
                      <span>Khoảng ngày</span>
                      <span>Trạng thái</span>
                      <span>Tỷ lệ (%)</span>
                    </div>

                    {chanceCalendar.map((d, i) => (
                      <div key={i} className="table-row">
                        <span>
                          {format(parseISO(d.start), "dd/MM")}
                          {d.start !== d.end ? ` – ${format(parseISO(d.end), "dd/MM")}` : ""}
                        </span>
                        <span>{d.status}</span>
                        <span className="chance">{d.chance}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* --- TAB 3: Cơ hội tránh thai --- */}
          {tab === "avoid" && (
            <div className="form-section">
              <label>Ngày rụng trứng dự kiến</label>
              <input
                type="date"
                value={ovulationInput}
                max={new Date().toISOString().split("T")[0]} //  Không cho chọn ngày tương lai
                onChange={(e) => setOvulationInput(e.target.value)}
              />

              <button className="btn-calc" onClick={calculateAvoid}>
                Tính cơ hội tránh thai
              </button>

              {avoidCalendar.length > 0 && (
                <div className="fertility-result">
                  <h3>🚫 Kết quả cơ hội tránh thai</h3>
                  <div className="chance-table">
                    <div className="table-header">
                      <span>Khoảng ngày</span>
                      <span>Trạng thái</span>
                      <span>Nguy cơ (%)</span>
                    </div>

                    {avoidCalendar.map((d, i) => (
                      <div key={i} className="table-row">
                        <span>
                          {format(parseISO(d.start), "dd/MM")}
                          {d.start !== d.end ? ` – ${format(parseISO(d.end), "dd/MM")}` : ""}
                        </span>
                        <span>{d.status}</span>
                        <span className="chance">{d.chance}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

      {/*  Miễn trừ trách nhiệm */}
      <div className="disclaimer">
        <div className="disclaimer-icon">ℹ️</div>
        <div className="disclaimer-content">
          <h4>Miễn trừ trách nhiệm</h4>
          <p>
            Công cụ này không cung cấp lời khuyên y tế mà chỉ dành cho mục đích cung cấp thông tin tham khảo.
            Đừng bao giờ bỏ qua lời khuyên y tế chuyên nghiệp trong quá trình tìm kiếm phương pháp điều trị
            vì những thông tin bạn đã đọc trên website. Hãy nhớ rằng mỗi cơ thể đều khác nhau.
          </p>
        </div>
      </div>

      {/*  Accordion thông tin chi tiết */}
      <div className="info-section">
        {/* mục 1 */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("method")}>
            <h4>Cách tính ngày rụng trứng</h4>
            <span>{openInfo.includes("method") ? "−" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("method") ? "open" : ""}`}>
            <p>
              Ngày rụng trứng thường xảy ra khoảng <b>14 ngày trước kỳ kinh tiếp theo</b>.
              Nếu chu kỳ của bạn là 28 ngày, rụng trứng thường rơi vào ngày thứ 14 kể từ
              ngày bắt đầu kỳ kinh gần nhất.
            </p>
          </div>
        </div>

        {/* mục 2 */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("signs")}>
            <h4>Dấu hiệu nhận biết rụng trứng</h4>
            <span>{openInfo.includes("signs") ? "−" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("signs") ? "open" : ""}`}>
            <ul>
              <li>Dịch nhầy cổ tử cung trở nên trong và dai như lòng trắng trứng.</li>
              <li>Nhiệt độ cơ thể tăng nhẹ.</li>
              <li>Cảm giác căng tức vùng bụng dưới hoặc một bên buồng trứng.</li>
              <li>Tăng ham muốn tình dục.</li>
              <li>Một số người có thể thấy ra dịch hồng nhạt nhẹ.</li>
            </ul>
          </div>
        </div>

        {/* mục 3 */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("increase")}>
            <h4>Làm thế nào để tăng cơ hội thụ thai?</h4>
            <span>{openInfo.includes("increase") ? "-" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("increase") ? "open" : ""}`}>
            <p>
              Quan hệ trong khoảng <b>2 ngày trước và sau ngày rụng trứng</b> giúp tăng khả năng thụ thai cao nhất.
              Ngoài ra, nên duy trì lối sống lành mạnh, tránh căng thẳng và giữ cân nặng ổn định.
            </p>
          </div>
        </div>

        {/* mục 4 */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("safe")}>
            <h4>Khoảng thời gian an toàn là khi nào?</h4>
            <span>{openInfo.includes("safe") ? "-" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("safe") ? "open" : ""}`}>
            <p>
              Thông thường, <b>5-7 ngày sau kỳ kinh</b> và <b>3–5 ngày trước kỳ kinh tiếp theo</b>
              là khoảng thời gian tương đối an toàn để tránh thai tự nhiên.
            </p>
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
              https://medlatec.vn/tin-tuc/cach-tinh-chu-ky-kinh-nguyet-de-co-thai-va-tranh-thai-an-toan-s195-n20367<br />
              https://www.vinmec.com/vie/bai-viet/thoi-diem-de-thu-thai-trong-chu-ky-kinh-nguyet-vi
            </p>
          </div>
        </div>
      </div>
    </div>
    <Footer />
    </>
  );
};
