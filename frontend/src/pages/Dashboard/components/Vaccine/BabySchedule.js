import { LuClipboardList, LuPen, LuTrash2 } from "react-icons/lu";

export const BabySchedule = ({ vaccines, schedules, setSchedules, setFormData, setIsEditing }) => {
  const handleDelete = (id) => {
    if (window.confirm("Xác nhận xóa lịch tiêm này?")) {
      setSchedules(schedules.filter((s) => s.ScheduleID !== id));
    }
  };

  const handleEdit = (schedule) => {
    setFormData(schedule);
    setIsEditing(true);
  };

  return (
    <>
      <div className="card shadow-sm">
        <div className="card-header bg-info text-white">
          <div style={{ display: "flex", gap: "10px", alignItems: "center", justifyContent: "center" }}>
            <LuClipboardList />
            <span>Danh sách lịch tiêm của bé sau sinh</span>
          </div>
        </div>
        <div className="card-body p-0">
          <table className="table mb-0">
            <thead className="table-info text-center">
              <tr>
                <th>STT</th>
                <th>Vaccine</th>
                <th className="text-center">Tháng tuổi</th>
                <th>Tổng mũi</th>
                <th>Mũi số</th>
                <th>Ngày đề xuất sau khi sinh</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {[...schedules]
                .sort((a, b) => {
                  if (a.SuggestedDateDays !== b.SuggestedDateDays) {
                    return a.SuggestedDateDays - b.SuggestedDateDays;
                  }

                  // Nếu bằng nhau, so sánh tiếp theo tuần sinh
                  return a.AgeInMonths - b.AgeInMonths;
                })
                .filter((schedule) => schedule.TargetGroup === "Baby")
                .map((s, index) => {
                  const vaccine = vaccines.find((v) => v.VaccineID === s.VaccineID);

                  function addDays(daysToAdd) {
                    const result = new Date();
                    result.setDate(result.getDate() + daysToAdd);

                    const day = String(result.getDate()).padStart(2, '0');
                    const month = String(result.getMonth() + 1).padStart(2, '0');
                    const year = result.getFullYear();

                    return `${day}/${month}/${year}`;
                  }

                  return (
                    <tr key={s.ScheduleID} className="text-center" style={{ verticalAlign: "middle" }}>
                      <td>{index + 1}</td>
                      <td className="text-start">{vaccine?.VaccineName}</td>
                      <td className="text-center">{s.AgeInMonths || "-"}</td>
                      <td>{s.TotalDose}</td>
                      <td>{s.DoseNumber}</td>
                      {/* <td>{addDays(s.SuggestedDateDays) || "-"}</td> */}
                      <td>{s.SuggestedDateDays || "-"}</td>
                      <td style={{ display: "flex", justifyContent: "center" }}>
                        <button
                          className="btn btn-sm"
                          onClick={() => handleEdit(s)}
                        >
                          <LuPen size={18} />
                        </button>
                        <button
                          className="btn btn-sm"
                          onClick={() => handleDelete(s.ScheduleID)}
                        >
                          <LuTrash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              {schedules.length === 0 && (
                <tr>
                  <td colSpan="9" className="text-center text-muted py-3">
                    Chưa có lịch tiêm nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};
