import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import { Scatter } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const GrowthLog = () => {
  const [whoData, setWhoData] = useState([]);
  const [baby, setBaby] = useState(null);
  const [form, setForm] = useState({
    name: "",
    date: "",
    month: "",
    value: "",
  });
  const [fileType, setFileType] = useState("who_weight_boys.csv");

  const getPlaceholder = () => {
    if (fileType.includes("weight")) return "Nhập cân nặng (kg)";
    if (fileType.includes("height")) return "Nhập chiều cao (cm)";
    return "Nhập giá trị đo";
  };

  // 🧠 Load dữ liệu WHO CSV
  useEffect(() => {
    Papa.parse(`/data/${fileType}`, {
      download: true,
      header: true,
      dynamicTyping: true,
      skipEmptyLines: true,
      complete: (result) => {
        const formatted = result.data
          .filter((d) => d.Month && d["50th"])
          .map((d) => ({
            month: Number(d.Month),
            p3: Number(d["3rd"]),
            p15: Number(d["15th"]),
            p50: Number(d["50th"]),
            p85: Number(d["85th"]),
            p97: Number(d["97th"]),
          }));
        setWhoData(formatted);
      },
    });
  }, [fileType]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.date || !form.month || !form.value)
      return alert("Vui lòng nhập đầy đủ thông tin!");
    if (form.month > 30)
      return alert("Biểu đồ chỉ hỗ trợ bé đến 30 tháng tuổi!");

    setBaby({
      name: form.name.trim(),
      month: parseFloat(form.month),
      value: parseFloat(form.value.replace(",", ".")),
    });
  };

  const whoLines = [
    { key: "p3", color: "#f44336", label: "3rd percentile" },
    { key: "p15", color: "#ff9800", label: "15th percentile" },
    { key: "p50", color: "#4caf50", label: "50th percentile (Trung bình)" },
    { key: "p85", color: "#ff9800", label: "85th percentile" },
    { key: "p97", color: "#f44336", label: "97th percentile" },
  ];

  const data = {
    labels: whoData.map((d) => d.month),
    datasets: [
      ...whoLines.map((line) => ({
        label: line.label,
        data: whoData.map((d) => ({ x: d.month, y: d[line.key] })),
        borderColor: line.color,
        borderWidth: 1.5,
        showLine: true,
        pointRadius: 0,
        fill: false,
        tension: 0.3,
      })),
      baby && {
        label: `Bé ${baby.name}`,
        data: [{ x: baby.month, y: baby.value }],
        backgroundColor: "#2196f3",
        borderColor: "#2196f3",
        pointRadius: 6,
        showLine: false,
      },
    ].filter(Boolean),
  };

  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: `WHO - Biểu đồ tăng trưởng cho ${form.name || "bé"}`,
        font: { size: 18 },
        color: "#222",
      },
      legend: { display: true, position: "bottom" },
    },
    scales: {
      x: {
        title: { display: true, text: "Tuổi (tháng)", color: "#444" },
        type: "linear",
        min: 0,
        max: 30,
        ticks: { stepSize: 2 },
      },
      y: {
        title: {
          display: true,
          text: fileType.includes("weight")
            ? "Cân nặng (kg)"
            : "Chiều cao (cm)",
          color: "#444",
        },
      },
    },
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #f9f9ff 0%, #fff0f6 100%)",
        paddingTop: 60,
        paddingBottom: 80,
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: "#1a237e" }}>
          📈 Theo dõi tăng trưởng WHO
        </h1>
      </div>

      {/* 🧾 Form nhập */}
      <form
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          width: 350,
          margin: "0 auto",
          padding: 25,
          borderRadius: 16,
          boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <input
          type="text"
          placeholder="Tên bé"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
        />
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
        />
        <select
          value={fileType}
          onChange={(e) => setFileType(e.target.value)}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
        >
          <option value="who_weight_boys.csv">Cân nặng - Bé trai</option>
          <option value="who_weight_girls.csv">Cân nặng - Bé gái</option>
          <option value="who_height_boys.csv">Chiều cao - Bé trai</option>
          <option value="who_height_girls.csv">Chiều cao - Bé gái</option>
          <option value="who_head_boys.csv">Chu vi đầu - Bé trai</option>
          <option value="who_head_girls.csv">Chu vi đầu - Bé gái</option>
        </select>
        <input
          type="number"
          placeholder="Tháng tuổi"
          value={form.month}
          onChange={(e) => setForm({ ...form, month: e.target.value })}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
        />
        <input
          type="text"
          placeholder={getPlaceholder()}
          value={form.value}
          onChange={(e) => setForm({ ...form, value: e.target.value })}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
        />
        <button
          type="submit"
          style={{
            background: "#e91e63",
            color: "white",
            padding: 10,
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          🔍 Xem biểu đồ
        </button>
      </form>

      {/* 📈 Biểu đồ */}
      <div
        style={{
          marginTop: 60,
          marginInline: "auto",
          background: "#fff",
          width: "90%",
          maxWidth: 900,
          padding: 25,
          borderRadius: 16,
          boxShadow: "0 8px 20px rgba(0,0,0,0.1)",
        }}
      >
        {whoData.length === 0 ? (
          <p style={{ textAlign: "center" }}>Đang tải dữ liệu WHO...</p>
        ) : !baby ? (
          <p style={{ textAlign: "center" }}>
            Hãy nhập thông tin để xem biểu đồ.
          </p>
        ) : (
          <Scatter data={data} options={options} />
        )}
      </div>

      {/* 📘 Phần thông tin */}
      <GrowthInfoWHO />
    </div>
  );
};

// ==========================
// 📖 PHẦN THÔNG TIN WHO (Accordion)
// ==========================
const GrowthInfoWHO = () => {
  const [openInfo, setOpenInfo] = useState([]);

  const toggleInfo = (key) => {
    setOpenInfo((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const infoList = [
    {
      key: "percentileDrop",
      title: "Bách phân vị của trẻ có thể bị giảm không?",
      content:
        "Có. Khi tốc độ tăng trưởng của trẻ chậm lại so với tiêu chuẩn, bách phân vị có thể giảm. Nếu bé vẫn khỏe mạnh và phát triển đều theo thời gian, điều này không đáng lo.",
    },
    {
      key: "headSize",
      title: "Chu vi vòng đầu của bé trai lớn hơn vòng đầu của bé gái?",
      content:
        "Đúng vậy. Trung bình vòng đầu của bé trai thường lớn hơn bé gái khoảng 0.5–1cm. Đây là sự khác biệt sinh lý bình thường.",
    },
    {
      key: "premature",
      title:
        "Liệu trẻ sinh non có bách phân vị nhỏ hơn trẻ sinh đủ tháng không?",
      content:
        "Có. Trẻ sinh non thường có cân nặng và chiều cao thấp hơn, nhưng có thể bắt kịp trong 1–2 năm đầu đời nếu được chăm sóc tốt.",
    },
    {
      key: "lowPercentile",
      title:
        "Con tôi ở bách phân vị thấp hơn trung bình. Tôi có nên lo lắng không?",
      content:
        "Không nhất thiết. Nếu bé vẫn phát triển đều, việc ở bách phân vị thấp không đáng lo. Chỉ cần chú ý khi bé tụt qua nhiều đường liên tục.",
    },
    {
      key: "measureHead",
      title: "Tại sao cần đo chu vi vòng đầu của trẻ?",
      content:
        "Vì vòng đầu phản ánh sự phát triển của não bộ, giúp bác sĩ đánh giá sớm nguy cơ chậm phát triển hoặc rối loạn thần kinh.",
    },
    {
      key: "bmiKids",
      title:
        "BMI của trẻ em có được đánh giá khác với BMI của người lớn không?",
      content:
        "Có. BMI của trẻ được so sánh theo độ tuổi và giới tính trên biểu đồ WHO, không dùng ngưỡng người lớn.",
    },
    {
      key: "source",
      title: "Nguồn tham khảo",
      content: `WHO Child Growth Standards (2006)
https://www.who.int/tools/child-growth-standards/standards/weight-for-age`,
    },
  ];

  return (
    <div
      className="info-section"
      style={{
        maxWidth: "800px",
        margin: "60px auto 0",
        background: "#fff",
        padding: "25px",
        borderRadius: "16px",
        boxShadow: "0 6px 16px rgba(0,0,0,0.1)",
      }}
    >
      <h3 style={{ color: "#1a237e", fontWeight: 600, marginBottom: 20 }}>
        ℹ️ Thông tin
      </h3>

      {infoList.map((item) => (
        <div
          className="info-item"
          key={item.key}
          style={{
            borderBottom: "1px solid #eee",
            padding: "10px 0",
          }}
        >
          <div
            className="info-header"
            onClick={() => toggleInfo(item.key)}
            style={{
              display: "flex",
              justifyContent: "space-between",
              cursor: "pointer",
              fontWeight: 500,
            }}
          >
            <h4 style={{ margin: 0 }}>{item.title}</h4>
            <span style={{ fontWeight: 700 }}>
              {openInfo.includes(item.key) ? "−" : "+"}
            </span>
          </div>
          <div
            className={`info-body ${openInfo.includes(item.key) ? "open" : ""}`}
            style={{
              marginTop: openInfo.includes(item.key) ? 8 : 0,
              maxHeight: openInfo.includes(item.key) ? "200px" : "0",
              overflow: "hidden",
              transition: "all 0.3s ease",
              color: "#555",
            }}
          >
            <p style={{ margin: 0, whiteSpace: "pre-line" }}>{item.content}</p>
          </div>
        </div>
      ))}
    </div>
  );
};
