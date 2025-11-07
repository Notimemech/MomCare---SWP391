import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import { Line } from "react-chartjs-2";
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
import { Header } from "../../components/Header/Header";

ChartJS.register(
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
  Legend
);

const AccordionItem = ({ title, content }) => {
  const [open, setOpen] = useState(false);
  return (
    <div
      style={{
        borderBottom: "1px solid #ddd",
        padding: "10px 0",
        cursor: "pointer",
      }}
    >
      <div
        onClick={() => setOpen(!open)}
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontWeight: "bold",
          fontSize: 16,
          color: "#1a237e",
        }}
      >
        {title}
        <span style={{ fontSize: 20 }}>{open ? "−" : "+"}</span>
      </div>
      {open && (
        <p
          style={{
            marginTop: 8,
            fontSize: 15,
            lineHeight: 1.6,
            color: "#333",
          }}
        >
          {content}
        </p>
      )}
    </div>
  );
};

export const GrowthLog = () => {
  const [tab, setTab] = useState("weight");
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

  const getFileName = () =>
    `who_${tab}_${form.gender === "boy" ? "boys" : "girls"}.csv`;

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

  //  Validate cập nhật
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name || !form.month || !form.weight || !form.height || !form.head)
      return alert("Vui lòng nhập đầy đủ thông tin!");

    const month = parseFloat(form.month);
    const weight = parseFloat(form.weight);
    const height = parseFloat(form.height);
    const head = parseFloat(form.head);

    //  Kiểm tra tháng tuổi hợp lệ
    if (month < 0 || month > 60) {
      alert(
        "Công cụ chỉ hỗ trợ tính biểu đồ cho các bé từ 0–60 tháng tuổi theo WHO!"
      );
      return;
    }

    //  Kiểm tra giá trị âm
    if (weight < 0) return alert("Không được nhập chỉ số cân nặng âm!");
    if (height < 0) return alert("Không được nhập chỉ số chiều cao âm!");
    if (head < 0) return alert("Không được nhập chỉ số chu vi đầu âm!");

    // Nếu hợp lệ
    setBaby({
      name: form.name.trim(),
      month,
      weight,
      height,
      head,
    });
  };

  const whoLines = [
    { key: "p3", color: "#f44336", label: "3rd percentile" },
    { key: "p15", color: "#ff9800", label: "15th percentile" },
    { key: "p50", color: "#4caf50", label: "50th percentile (Trung bình)" },
    { key: "p85", color: "#ff9800", label: "85th percentile" },
    { key: "p97", color: "#f44336", label: "97th percentile" },
  ];

  const getBabyValue = () => {
    if (!baby) return null;
    if (tab === "weight") return baby.weight;
    if (tab === "height") return baby.height;
    if (tab === "head") return baby.head;
  };

  const data = {
    datasets: [
      ...whoLines.map((line) => ({
        label: line.label,
        data: whoData.map((d) => ({ x: d.month, y: d[line.key] })),
        borderColor: line.color,
        borderWidth: 2,
        pointRadius: 0,
        fill: false,
        tension: 0.4,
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
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: `Biểu đồ ${yLabel} - ${
          form.gender === "boy" ? "Bé trai" : "Bé gái"
        }`,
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
        grid: { color: "#eee" },
        ticks: {
          stepSize: 5,
          callback: (value) => (value % 10 === 0 ? value : ""),
        },
      },
      y: {
        title: { display: true, text: yLabel },
        grid: { color: "#eee" },
      },
    },
  };

  return (
    <>
      <Header />
      <div
        style={{
          minHeight: "calc(100vh - 100px)",
          background: "#fff",
          paddingTop: 40,
          paddingBottom: 40,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "#1a237e" }}>
            📊 Biểu đồ tăng trưởng của bé
          </h1>
        </div>

        {/* --- Form submit --- */}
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

        {/* Tabs */}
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
                border:
                  tab === "weight" ? "2px solid #e91e63" : "1px solid #ccc",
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
                border:
                  tab === "height" ? "2px solid #e91e63" : "1px solid #ccc",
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

        {/* Biểu đồ */}
        {baby && (
          <>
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
                <div style={{ height: 450 }}>
                  <Line data={data} options={options} />
                </div>
              )}
            </div>

            {/* Miễn trừ & Thông tin */}
            <div
              style={{ maxWidth: 900, margin: "60px auto", padding: "0 20px" }}
            >
              <div style={{ marginBottom: 40 }}>
                <h3
                  style={{
                    color: "#1a237e",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <span style={{ marginRight: 8 }}>ℹ️</span> Miễn trừ trách
                  nhiệm
                </h3>
                <p
                  style={{
                    lineHeight: 1.7,
                    textAlign: "justify",
                    fontSize: 15,
                  }}
                >
                  Công cụ Biểu đồ Tăng trưởng của Trẻ em đo chiều cao và cân
                  nặng của trẻ dựa trên các bách phân vị trung bình do Tổ chức Y
                  tế Thế giới (WHO), Trung tâm Kiểm soát và Phòng ngừa Dịch bệnh
                  (CDC) thiết lập, cũng như các số liệu do Bộ Y tế Việt Nam
                  khuyến cáo. Công cụ này chỉ dành cho việc tham khảo thông tin
                  mà không tính đến các yếu tố khác như di truyền hoặc tình
                  trạng sức khỏe đặc biệt của mỗi trẻ. Do đó, kết quả này không
                  thể thay thế đánh giá và chẩn đoán của bác sĩ chuyên khoa.
                  Chúng tôi khuyên bạn nên tham khảo ý kiến của bác sĩ nhi khoa
                  của con bạn hoặc nhà cung cấp dịch vụ y tế tại địa phương để
                  có đánh giá chính xác hơn.
                </p>
              </div>

              <h3
                style={{
                  color: "#1a237e",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <span style={{ marginRight: 8 }}>📘</span> Thông tin
              </h3>

              {[
                {
                  key: "what",
                  title: "Biểu đồ Tăng trưởng của Trẻ em là gì?",
                  content:
                    "Biểu đồ tăng trưởng giúp các bậc phụ huynh và bác sĩ nhi khoa theo dõi sự phát triển của trẻ theo thời gian. Chiều cao, cân nặng, vòng đầu và chỉ số BMI của trẻ có thể được so sánh với các thông số của các trẻ cùng tuổi và giới tính để xác định xem trẻ có đang tăng trưởng một cách phù hợp hay không.",
                },
                {
                  key: "how",
                  title: "Cách đọc biểu đồ tăng trưởng của trẻ như thế nào?",
                  content:
                    "Mỗi đường cong tương ứng với một bách phân vị. Nếu kết quả của trẻ nằm trong vùng từ 15th đến 85th được xem là bình thường.",
                },
                {
                  key: "why",
                  title:
                    "Tại sao việc theo dõi sự phát triển của trẻ lại quan trọng?",
                  content:
                    "Theo dõi biểu đồ giúp phát hiện sớm các vấn đề dinh dưỡng hoặc phát triển bất thường.",
                },{
                  key: "source",
                  title:
                    "Nguồn tham khảo",
                  content:
                    "https://www.who.int/tools/child-growth-standards/standards/weight-for-age",
                },
              ].map((item) => (
                <AccordionItem
                  key={item.key}
                  title={item.title}
                  content={item.content}
                />
              ))}
            </div>
          </>
        )}
      </div>
      <Footer />
    </>
  );
};
