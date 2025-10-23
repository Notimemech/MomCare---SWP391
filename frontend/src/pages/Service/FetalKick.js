import React, { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";

export const FetalKick = () => {
  const { isLogin, infoUser } = useAuth(); // Lấy thông tin user
  const [kickCount, setKickCount] = useState(0);
  const API_URL = "http://localhost:5000/api/journal";

  //  Lấy số lần đạp hôm nay
  const fetchTodayKick = async () => {
    if (!infoUser?.UserID) return;
    try {
      const res = await fetch(`${API_URL}/${infoUser.UserID}`);
      if (!res.ok) throw new Error("Lỗi tải dữ liệu");
      const data = await res.json();

      const today = new Date().toLocaleDateString("vi-VN");
      const todayRecord = data.data?.find(
        (item) =>
          new Date(item.CreatedAt).toLocaleDateString("vi-VN") === today
      );
      setKickCount(todayRecord ? todayRecord.KickCount : 0);
    } catch (error) {
      console.error(" Lỗi khi tải dữ liệu:", error);
    }
  };

  
  useEffect(() => {
    if (isLogin) fetchTodayKick();
  }, [isLogin, infoUser]);

  //  Gọi API tăng 1 lần đạp
  const handleKick = async () => {
    if (!infoUser?.UserID) return;
    try {
      const res = await fetch(`${API_URL}/kick/${infoUser.UserID}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();

      if (data.data && data.data.KickCount !== undefined) {
        setKickCount(data.data.KickCount);
      }

      //  Hiệu ứng click nút
      const btn = document.querySelector(".kick-button");
      if (btn) {
        btn.classList.add("clicked");
        setTimeout(() => btn.classList.remove("clicked"), 300);
      }

      //  Hiệu ứng bong bóng bay lên
      const bubble = document.createElement("div");
      bubble.className = "kick-bubble";
      document.body.appendChild(bubble);
      setTimeout(() => bubble.remove(), 1000);
    } catch (err) {
      console.error(" Lỗi khi gửi dữ liệu:", err);
    }
  };

  //  Nếu chưa đăng nhập thì không hiển thị gì
  if (!isLogin) return null;

  return (
    <div
      className="fetal-kick-container"
      style={{
        position: "fixed",
        bottom: "30px",
        right: "30px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "10px",
        zIndex: 1000,
      }}
    >
      <button
        className="kick-button"
        onClick={handleKick}
        style={{
          background: "radial-gradient(circle, #ff4fa1, #e91e63)",
          border: "none",
          borderRadius: "50%",
          width: "65px",
          height: "65px",
          cursor: "pointer",
          boxShadow: "0 6px 20px rgba(255, 64, 129, 0.5)",
          transition: "transform 0.1s",
        }}
        onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.9)")}
        onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        👣
      </button>

      <div
        className="kick-info"
        style={{
          background: "white",
          padding: "8px 15px",
          borderRadius: "20px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
          fontSize: "14px",
          color: "#d81b60",
          fontWeight: "500",
        }}
      >
        Hôm nay bé đã đạp <span>{kickCount}</span> lần
      </div>
    </div>
  );
};
