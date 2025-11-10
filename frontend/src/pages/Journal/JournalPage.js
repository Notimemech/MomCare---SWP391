// src/Journal/JournalPage.js
import { useEffect, useState } from "react";
import { useAuth } from "../../hooks/useAuth"; // 👈 import custom hook của bạn
import JournalForm from "./JournalForm";
import JournalList from "./JournalList";
import KickChart from "./KickChart";
import { getJournals, updateTodayJournal } from "./JournalService";

export function JournalPage() {
  const { isLogin, infoUser } = useAuth(); // ✅ Lấy thông tin đăng nhập
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🟦 Hàm tải dữ liệu
  const loadData = async () => {
    if (!infoUser) return; // chưa có user → bỏ qua
    setLoading(true);
    const res = await getJournals(infoUser.UserID);
    setJournals(res.data || []);
    setLoading(false);
  };

  // 🟦 Cập nhật journal
  const handleSubmitJournal = async (formData) => {
    if (!infoUser) return;
    await updateTodayJournal(infoUser.UserID, formData);
    await loadData();
  };

  useEffect(() => {
    if (infoUser) loadData();
  }, [infoUser]);

  // 🟦 Nếu chưa đăng nhập
  if (!isLogin) {
    return (
      <div className="container text-center mt-5">
        <h4> Bạn cần đăng nhập để xem nhật ký thai kỳ</h4>
      </div>
    );
  }

  return (
    <div className="container py-4" style={{ marginTop: "90px" }}>
      <h3 className="text-center mb-4 fw-bold text-primary">
        Nhật ký thai kỳ của mẹ
      </h3>

      <JournalForm onSubmit={handleSubmitJournal} />

      {loading ? (
        <p className="text-center text-muted">Đang tải dữ liệu...</p>
      ) : (
        <>
          <KickChart journals={journals} />
          <JournalList journals={journals} />
        </>
      )}
    </div>
  );
}
