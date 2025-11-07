import React, { useState } from "react";
import "./JournalList.css";

export default function JournalList({ journals }) {
  const [openMonths, setOpenMonths] = useState({});
  const [openDays, setOpenDays] = useState({});

  if (!journals || journals.length === 0) {
    return (
      <div className="card p-4 shadow-sm border-0">
        <h5 className="mb-3 text-primary fw-bold">Lịch sử gần đây</h5>
        <p className="text-muted">Chưa có dữ liệu nào.</p>
      </div>
    );
  }

  // ✅ Gom theo tháng
  const groupedByMonth = journals.reduce((acc, j) => {
    const [day, month, year] = formatDateVN(j.CreatedAt).split("/");
    const monthKey = `${month}/${year}`;
    if (!acc[monthKey]) acc[monthKey] = [];
    acc[monthKey].push(j);
    return acc;
  }, {});

  // ✅ Gom tiếp theo ngày trong mỗi tháng
  const groupedData = {};
  Object.keys(groupedByMonth).forEach((monthKey) => {
    const days = groupedByMonth[monthKey].reduce((acc, j) => {
      const date = formatDateVN(j.CreatedAt);
      if (!acc[date]) acc[date] = [];
      acc[date].push(j);
      return acc;
    }, {});
    groupedData[monthKey] = days;
  });

  const sortedMonthKeys = Object.keys(groupedData).sort(
    (a, b) =>
      new Date(b.split("/").reverse().join("-")) -
      new Date(a.split("/").reverse().join("-"))
  );

  // ✅ Toggle mở / đóng
  const toggleMonth = (month) =>
    setOpenMonths((prev) => ({ ...prev, [month]: !prev[month] }));

  const toggleDay = (day) =>
    setOpenDays((prev) => ({ ...prev, [day]: !prev[day] }));

  return (
    <div className="card p-4 shadow-sm border-0 mt-4 journal-list">
      <h5 className="text-primary fw-bold mb-3">Lịch sử nhật ký</h5>

      {sortedMonthKeys.map((monthKey) => {
        const days = groupedData[monthKey];
        const sortedDayKeys = Object.keys(days).sort(
          (a, b) =>
            new Date(b.split("/").reverse().join("-")) -
            new Date(a.split("/").reverse().join("-"))
        );

        return (
          <div key={monthKey} className="journal-month-section mb-4">
            {/* === Mức 1: Tháng === */}
            <div
              className="journal-date-title d-flex justify-content-between align-items-center bg-light p-2 rounded-3"
              onClick={() => toggleMonth(monthKey)}
              style={{ cursor: "pointer" }}
            >
              <span>Tháng {monthKey}</span>
              <span className="dropdown-icon">
                {openMonths[monthKey] ? "▲" : "▼"}
              </span>
            </div>

            {openMonths[monthKey] && (
              <div className="mt-2 ms-3">
                {sortedDayKeys.map((dayKey) => {
                  const entries = days[dayKey];
                  const maxKickCount = Math.max(
                    ...entries.map((e) => e.KickCount || 0)
                  );
                  const isHealthy = maxKickCount >= 10;

                  return (
                    <div key={dayKey} className="mb-3">
                      {/* === Mức 2: Ngày === */}
                      <div
                        className="journal-date-title d-flex justify-content-between align-items-center p-2 border rounded-3"
                        onClick={() => toggleDay(dayKey)}
                        style={{
                          cursor: "pointer",
                          backgroundColor: "#f9f9f9",
                        }}
                      >
                        <span>Ngày {dayKey}</span>
                        <span className="dropdown-icon">
                          {openDays[dayKey] ? "▲" : "▼"}
                        </span>
                      </div>

                      {/* Chi tiết trong ngày */}
                      {openDays[dayKey] && (
                        <div className="journal-entry-group mt-2 ms-3">
                          <div
                            className={`alert mt-2 mb-3 ${
                              isHealthy ? "alert-success" : "alert-danger"
                            }`}
                          >
                            {isHealthy ? (
                              <span>Thai nhi của bạn đang rất khỏe mạnh.</span>
                            ) : (
                              <span>
                                Sức khỏe của thai nhi đang có vấn đề, nên gặp
                                bác sĩ để khám.
                              </span>
                            )}
                          </div>

                          {entries.map((j) => (
                            <div
                              key={j.JournalID}
                              className="journal-entry shadow-sm p-3 mb-3 rounded-3"
                            >
                              <div className="d-flex justify-content-between align-items-center">
                                <small className="text-muted fw-semibold">
                                  {formatDateTimeFromSql(j.CreatedAt)}
                                </small>
                                <span className="text-dark">
                                  {j.KickCount || 0} lần thai máy
                                </span>
                              </div>
                              <div className="mt-2">
                                <p className="mb-1">
                                  <b>Triệu chứng:</b> {j.Symptoms || "Không có"}
                                </p>
                                <p className="mb-1">
                                  <b>Tâm trạng:</b> {j.Mood || "Bình thường"}
                                </p>
                                <p className="mb-0">
                                  <b>Cân nặng:</b>{" "}
                                  {j.Weight
                                    ? `${j.Weight} kg`
                                    : "Chưa cập nhật"}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ✅ Hàm định dạng */
function formatDateTimeFromSql(dateString) {
  if (!dateString) return "";
  const clean = dateString.replace("T", " ").replace("Z", "").trim();
  const [datePart, timePartRaw] = clean.split(" ");
  if (!datePart || !timePartRaw) return clean;
  const timePart = timePartRaw.split(".")[0];
  const [year, month, day] = datePart.split("-");
  return `${day}/${month}/${year} ${timePart}`;
}

function formatDateVN(dateString) {
  if (!dateString) return "";
  const clean = dateString.replace("T", " ").replace("Z", "").trim();
  const datePart = clean.split(" ")[0];
  const [year, month, day] = datePart.split("-");
  return `${day}/${month}/${year}`;
}
