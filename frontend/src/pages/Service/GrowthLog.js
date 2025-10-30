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
} from "chart.js";
import { Footer } from "../../components/Footer/Footer";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
  Legend
);

export const GrowthLog = () => {
  const [tab, setTab] = useState("weight"); // weight | height | head
  const [whoData, setWhoData] = useState([]);
  const [form, setForm] = useState({
    name: "",
    gender: "boy",
    month: "",
    weight: "",
    height: "",
    head: "",
  });
  const [baby, setBaby] = useState(null);

  // ✅ Hàm lấy tên file CSV theo tab và giới tính
  const getFileName = () => {
    return `who_${tab}_${form.gender === "boy" ? "boys" : "girls"}.csv`;
  };

  // ✅ Load dữ liệu WHO tương ứng tab và giới tính
  useEffect(() => {
    if (!tab) return;
    const file = getFileName();

    Papa.parse(`/data/${file}`, {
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
  }, [tab, form.gender]);

  // ✅ Xử lý khi bấm “Tính toán”
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.month || !form.weight || !form.height || !form.head)
      return alert("Vui lòng nhập đầy đủ thông tin!");

    if (form.month > 60)
      return alert("Biểu đồ chỉ hỗ trợ bé đến 60 tháng tuổi!");

    setBaby({
      name: form.name.trim(),
      month: parseFloat(form.month),
      weight: parseFloat(form.weight),
      height: parseFloat(form.height),
      head: parseFloat(form.head),
    });
  };

  // ✅ Dữ liệu WHO các đường bách phân vị
  const whoLines = [
    { key: "p3", color: "#f44336", label: "3rd percentile" },
    { key: "p15", color: "#ff9800", label: "15th percentile" },
    { key: "p50", color: "#4caf50", label: "50th percentile (Trung bình)" },
    { key: "p85", color: "#ff9800", label: "85th percentile" },
    { key: "p97", color: "#f44336", label: "97th percentile" },
  ];

  // ✅ Chọn giá trị bé dựa theo tab hiện tại
  const getBabyValue = () => {
    if (!baby) return null;
    if (tab === "weight") return baby.weight;
    if (tab === "height") return baby.height;
    if (tab === "head") return baby.head;
  };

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
        data: [{ x: baby.month, y: getBabyValue() }],
        backgroundColor: "#2196f3",
        borderColor: "#2196f3",
        pointRadius: 6,
        showLine: false,
      },
    ].filter(Boolean),
  };

  const yLabel =
    tab === "weight"
      ? "Cân nặng (kg)"
      : tab === "height"
      ? "Chiều cao (cm)"
      : "Chu vi đầu (cm)";

  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: `Biểu đồ ${yLabel} - ${form.gender === "boy" ? "Bé trai" : "Bé gái"}`,
        font: { size: 18 },
      },
      legend: { display: true, position: "bottom" },
    },
    scales: {
      x: {
        title: { display: true, text: "Tuổi (tháng)" },
        type: "linear",
        min: 0,
        max: 60,
      },
      y: {
        title: { display: true, text: yLabel },
      },
    },
  };

  return (
    <>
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
          📊 Biểu đồ tăng trưởng của bé
        </h1>
      </div>

      {/* FORM NHẬP DỮ LIỆU */}
      <form
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          width: 400,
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

        <select
          value={form.gender}
          onChange={(e) => setForm({ ...form, gender: e.target.value })}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
        >
          <option value="boy">Bé trai</option>
          <option value="girl">Bé gái</option>
        </select>

        <input
          type="number"
          placeholder="Tháng tuổi (0–60)"
          value={form.month}
          onChange={(e) => setForm({ ...form, month: e.target.value })}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
        />

        <input
          type="number"
          placeholder="Cân nặng (kg)"
          value={form.weight}
          onChange={(e) => setForm({ ...form, weight: e.target.value })}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
        />

        <input
          type="number"
          placeholder="Chiều cao (cm)"
          value={form.height}
          onChange={(e) => setForm({ ...form, height: e.target.value })}
          style={{ padding: 10, borderRadius: 8, border: "1px solid #ccc" }}
        />

        <input
          type="number"
          placeholder="Chu vi đầu (cm)"
          value={form.head}
          onChange={(e) => setForm({ ...form, head: e.target.value })}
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
          🚼 Tính toán & Hiển thị biểu đồ
        </button>
      </form>

      {/* TAB CHỌN LOẠI BIỂU ĐỒ */}
      {baby && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 12,
            marginTop: 40,
          }}
        >
          <button
            onClick={() => setTab("weight")}
            style={{
              padding: "10px 20px",
              borderRadius: 8,
              border: tab === "weight" ? "2px solid #e91e63" : "1px solid #ccc",
              background: tab === "weight" ? "#fce4ec" : "#fff",
            }}
          >
            ⚖️ Cân nặng
          </button>
          <button
            onClick={() => setTab("height")}
            style={{
              padding: "10px 20px",
              borderRadius: 8,
              border: tab === "height" ? "2px solid #e91e63" : "1px solid #ccc",
              background: tab === "height" ? "#fce4ec" : "#fff",
            }}
          >
            📏 Chiều cao
          </button>
          <button
            onClick={() => setTab("head")}
            style={{
              padding: "10px 20px",
              borderRadius: 8,
              border: tab === "head" ? "2px solid #e91e63" : "1px solid #ccc",
              background: tab === "head" ? "#fce4ec" : "#fff",
            }}
          >
            🧠 Chu vi đầu
          </button>
        </div>
      )}

      {/* BIỂU ĐỒ */}
      {baby && (
        <div
          style={{
            marginTop: 40,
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
          ) : (
            <Scatter data={data} options={options} />
          )}
        </div>
      )}
    </div>
    <Footer />
    </>
  );
};
