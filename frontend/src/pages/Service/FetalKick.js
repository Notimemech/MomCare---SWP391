import React, { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";

export const FetalKick = () => {
  const { infoUser } = useAuth();
  const [kicks, setKicks] = useState([]);
  const [isCounting, setIsCounting] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [duration, setDuration] = useState(null);
  const [history, setHistory] = useState([]);
  const [openInfo, setOpenInfo] = useState([]);

  const USER_ID = infoUser?.UserID;
  const API_URL = "http://localhost:5000/api/journal";

  //  Mở/đóng từng phần accordion riêng biệt
  const toggleInfo = (key) => {
    setOpenInfo((prev) =>
      prev.includes(key)
        ? prev.filter((item) => item !== key)
        : [...prev, key]
    );
  };

  //  Lấy lịch sử từ backend (SQL)
  const fetchHistory = async () => {
    try {
      if (USER_ID) {
        const res = await fetch(`${API_URL}/${USER_ID}`);
        if (res.ok) {
          const data = await res.json();
          setHistory(data);
        }
      }
    } catch (error) {
      console.error("Lỗi khi tải lịch sử:", error);
    }
  };

  // Gọi 1 lần khi mở trang
  useEffect(() => {

    fetchHistory();
  }, [USER_ID]);

  //  Bắt đầu đếm
  const startCounting = () => {
    setKicks([]);
    setDuration(null);
    setStartTime(new Date());
    setIsCounting(true);
  };

  //  Ghi nhận 1 lần đạp
  const recordKick = () => {
    if (!isCounting) return;
    setKicks((prev) => [...prev, new Date()]);
  };

  // 🔹 Khi đủ 10 lần đạp → tính thời gian và lưu vào DB
  useEffect(() => {
    if (kicks.length === 10 && startTime) {
      const endTime = kicks[kicks.length - 1];
      const diffMin = Math.round((endTime - startTime) / 60000);
      setDuration(diffMin);
      setIsCounting(false);

      const newRecord = {
        UserID: USER_ID,
        Symptoms: "Khỏe mạnh",
        Mood: "Vui vẻ",
        Weight: 58.5, // tuỳ chỉnh theo dữ liệu thực tế
        KickCount: 10,
      };

      fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(newRecord),
      })
        .then((res) => res.json())
        .then(() => fetchHistory())
        .catch((err) => console.log(" Lỗi khi lưu KickCount:", err));
    }
  }, [kicks]);

  // Định dạng giờ hiển thị
  const formatTime = (time) =>
    time
      ? new Date(time).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
      : "--:--";

  return (
    <div className="kickcount-page">
      <div className="header-section">
        <h2>Đếm cử động thai nhi (Kick Counter)</h2>
        <p>
          Theo dõi hoạt động thai nhi giúp mẹ biết bé đang phát triển khỏe mạnh.
          Thông thường, bé sẽ đạp ít nhất 10 lần trong 2 giờ khi mẹ nghỉ ngơi.
        </p>
      </div>

      <div className="kick-box">
        {/* --- Chưa bắt đầu --- */}
        {!isCounting && kicks.length === 0 && (
          <button className="btn-start" onClick={startCounting}>
            Bắt đầu đếm
          </button>
        )}

        {/* --- Đang đếm --- */}
        {isCounting && (
          <>
            <p className="kick-instruction">Nhấn nút mỗi khi mẹ cảm nhận bé đạp 👣</p>
            <button className="btn-kick" onClick={recordKick}>
              Bé đạp!
            </button>
            <p className="kick-count">
              Số lần đạp: <strong>{kicks.length}/10</strong>
            </p>
            <p>Bắt đầu lúc: {formatTime(startTime)}</p>
          </>
        )}

        {/* --- Kết quả --- */}
        {!isCounting && kicks.length > 0 && (
          <div className="result-box">
            <h3>Hoàn thành!</h3>
            <p>Bé đã đạp đủ 10 lần.</p>
            <p>
              Thời gian: <strong>{duration} phút</strong>
            </p>
            <p className="note">
              Nếu mất hơn 2 giờ cho 10 cử động, hãy nghỉ ngơi, ăn nhẹ rồi thử lại.
              Nếu vẫn ít cử động, nên liên hệ bác sĩ.
            </p>
            <button className="btn-reset" onClick={startCounting}>
              Đếm lại
            </button>
          </div>
        )}
      </div>

      {/* --- Bảng thống kê tuần --- */}
      {history?.data?.length > 0 && (
        <div className="history-section">
          <h3>📅 Thống kê 7 ngày gần nhất</h3>
          <table className="history-table">
            <thead>
              <tr>
                <th>Ngày</th>
                <th>Giờ bắt đầu</th>
                <th>Số lần đạp</th>
                <th>Thời gian (phút)</th>
              </tr>
            </thead>
            <tbody>
              {history.data.map((item, index) => (
                <tr key={index}>
                  <td>{new Date(item.CreatedAt).toLocaleDateString("vi-VN")}</td>
                  <td>{formatTime(item.CreatedAt)}</td>
                  <td>{item.KickCount}</td>
                  <td>{item.duration || "--"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* --- Phần thông tin chi tiết --- */}
      <div className="info-section">

        {/* thời điểm nên đếm số lần cử động*/}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("reason")}>
            <h4>Thời điểm nên đếm số lần cử động</h4>
            <span>{openInfo.includes("reason") ? "−" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("reason") ? "open" : ""}`}>
            <p>
              Khoảng thời gian người phụ nữ bắt đầu cảm nhận được những cử động này của thai nhi là khác nhau.
              Đối với thai phụ con so, thời điểm bắt đầu đếm thai máy là 18 - 20 tuần; với thai phụ con rạ thì
              có thể sớm hơn vài tuần.Người mẹ cảm nhận được rõ ràng nhất cử động của thai nhi ở thời điểm sau
              tuần thứ 28 của thai kỳ.Khi trạng thái thai nhi có vấn đề bất thường, cử động của thai sẽ giảm
              xuống, mục đích nhằm giảm tiêu thụ oxy và giảm tiêu hao năng lượng. Tuy nhiên, cử động thai nhi
              không chỉ phụ thuộc vào những thay đổi bất thường bên trong cơ thể mà còn phụ thuộc vào các yếu
              tố khác như: trạng thái ngủ của thai nhi, lượng nước ối, vị trí nhau bám (giảm khi bánh nhau ở mặt trước);
              tư thế (cử động thai ở tư thế đứng hay ngồi ít hơn khi ở tư thế nằm); mẹ uống rượu, hút thuốc hay có sử dụng
              các thuốc (thuốc an thần nhóm diazepam, methadone, opioid...), mẹ bị béo phì hay có thai lần đầu.
            </p>
          </div>
        </div>

        {/* Cách đếm số lần đạp như thế nào */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("method")}>
            <h4>Cách đếm số lần đạp</h4>
            <span>{openInfo.includes("method") ? "−" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("method") ? "open" : ""}`}>
            <p>
              Trước khi đếm số lần thai máy, thai phụ cần đi tiểu để làm trống bàng quang của mình,
              nằm thư giãn và đặt tay lên bụng để đếm số cử động của thai nhi.Đếm số lần thai máy cử
              động trong vòng một giờ.Thai nhi khỏe mạnh khi có ít nhất 4 đợt cử động trong 1 giờ.
              Nếu có ít hơn 4 đợt cử động thai, thai phụ phải nằm nghỉ và đếm cử động thai trong 1 giờ
              tiếp theo hoặc đếm trong 2 giờ. Nếu trong 2 giờ tiếp theo, có ít hơn 10 cử động thai, cần
              đến ngay cơ sở y tế để theo dõi tình trạng thai bằng những phương pháp khác.
              Mỗi ngày, bà mẹ hãy chọn cùng một thời điểm để dễ dàng trong việc theo dõi và đánh giá cử
              động thai, có thể sau khi ăn sáng, trưa hoặc tối. Tốt nhất là đếm số lần thai máy sau ăn no
              và sau khi đã đi tiểu. Nên đếm thai máy cử động thai 2 – 3 lần trong ngày, vào những giờ cố định.
              Khi thai ngủ, số lần thai máy sẽ giảm hoặc không có. Thời gian thai nhi ngủ khoảng 20-40 phút, thông
              thường không quá 90 phút.
            </p>
          </div>
        </div>

        {/* Cách đánh giá sức khỏe của trẻ */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("health")}>
            <h4>Cách đánh giá sức khỏe của trẻ</h4>
            <span>{openInfo.includes("health") ? "−" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("health") ? "open" : ""}`}>
            <p>
              Bình thường thai nhi khỏe khi có hơn 4 lần cử động mỗi giờ.
              Nếu trong 2 giờ liên tiếp, cử đông thai nhi có dưới 3 lần hay ít hơn thì đây là dấu hiệu báo động nghi
              ngờ thai nhi yếu,người mẹ nên đi khám để được theo dõi sức khỏe thai bằng máy Monitor.Số cử động trung
              bình mỗi ngày của thai nhi là 16 - 45 lần; khoảng cách tối đa ghi nhận giữa các lần thai máy là 50 - 75 phút.
              Có thể không cảm nhận được cử động của thai nhi trong khoảng thời gian thai nhi ngủ. Thời gian ngủ của thai
              nhi thường 20 - 40 phút, hiếm khi quá 90 phút.Bà mẹ nên nghỉ ngơi tư thế nằm, và tập trung đếm số lần thai máy
              (đá, đấm, xoay, cuộn) trong vòng 1 giờ, cùng với số thời gian để có được 10 cử động thai, và ghi lại trong 1 biểu
              đồ. Hãy tránh chu kỳ ngủ của thai (có thể từ 20 đến 75 phút). Buổi tối tới đêm là lúc thai nhi hoạt động nhiều nhất.
              Số lần thai máy thường cao nhất ở khoảng tuần 28-32, sau đó giảm chút ít khi sắp sinh. Ở thời điểm chuẩn bị sinh, số
              lần thai máy trung bình trong 1 giờ khi thai hoạt động là 31.
            </p>
          </div>
        </div>

        {/* Phương pháp đếm thời gian trong đếm số lần */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("timing")}>
            <h4>Phương pháp đếm thời gian trong đếm số lần</h4>
            <span>{openInfo.includes("timing") ? "−" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("timing") ? "open" : ""}`}>
            <p>
              Đếm thời gian cho 10 cử động thai là phương pháp ưa dùng nhất hiện nay. Thời gian trung bình để đếm được 10
              cử động thai rất dao động, có thể từ 10 đến 21 phút, theo các nhóm nghiên cứu khác nhau. 90% các sản phụ đếm
              được 10 cử động trong vòng 25 phút khi thai tuần 28-36 và 35 phút khi thai 37-40 tuần.
              Chưa có một con số nào được sử dụng để tham chiếu cho các bà mẹ Việt Nam và bệnh viện Đa khoa Quốc tế Vinmec đang xây dựng
              khoảng tham chiếu ấy qua thực hành của bà mẹ đến khám và sinh tại đây. Quan trọng nhất: Nếu số lần thai máy dưới 10
              trong vòng 2 giờ, đó là dấu hiệu nguy hiểm và cần tới bệnh viện để điều trị và theo dõi ngay khi có thể.
              Giảm số lần thai máy có thể gặp trong các trường hợp: Lượng nước ối quá nhiều hay quá ít, thai quá ngày sinh hay
              thai chậm phát triển trong tử cung, đa thai, và các bệnh lý của mẹ như huyết áp cao hay đái tháo đường. Trong những
              trường hợp này, các bác sĩ sẽ đánh giá tình trạng thai qua các thăm dò sâu hơn ví dụ tạo và theo dõi hồ sơ sinh lý
              của thai.
            </p>
          </div>
        </div>

        {/* Nguồn tham khảo */}
        <div className="info-item">
          <div className="info-header" onClick={() => toggleInfo("reference")}>
            <h4>Nguồn tham khảo</h4>
            <span>{openInfo.includes("reference") ? "−" : "+"}</span>
          </div>
          <div className={`info-body ${openInfo.includes("reference") ? "open" : ""}`}>
            <p>
              <b>Cử động thai khi mang thai</b><br />
              https://www.vinmec.com/vie/bai-viet/cu-dong-thai-nen-dem-luc-nao-trong-ngay-vi<br />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
