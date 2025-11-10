import React, { useState, useEffect } from "react";
import { useAuth } from "../../hooks/useAuth";

export const FetalKick = () => {
  const { isLogin, infoUser } = useAuth();
  const [kickCount, setKickCount] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const API_URL = "http://localhost:5000/api/journal";
  const COUNTDOWN_TIME = 7200; // 2 tiếng = 7200 giây

  // ============================
  // LẤY KEY LOCAL RIÊNG CHO USER
  // ============================
  const getLocalKeys = (userId) => ({
    start: `kickStartTime_${userId}`,
    count: `kickCount_${userId}`,
  });

  // ============================
  // LOAD DỮ LIỆU BAN ĐẦU
  // ============================
  useEffect(() => {
    if (!infoUser?.UserID) return;

    const keys = getLocalKeys(infoUser.UserID);
    const savedStart = localStorage.getItem(keys.start);
    const savedCount = localStorage.getItem(keys.count);

    if (savedStart) {
      const elapsed = Math.floor((Date.now() - Number(savedStart)) / 1000);
      if (elapsed < COUNTDOWN_TIME) {
        setCountdown(COUNTDOWN_TIME - elapsed);
        setKickCount(Number(savedCount) || 0);
        return;
      }
    }

    // Nếu chưa có session hoặc đã quá hạn -> reset sạch
    setKickCount(0);
    setCountdown(0);
    localStorage.removeItem(keys.start);
    localStorage.removeItem(keys.count);
  }, [isLogin, infoUser?.UserID]);

  // ============================
  // RESET KHI ĐĂNG XUẤT HOẶC ĐỔI USER
  // ============================
  useEffect(() => {
    if (!isLogin || !infoUser?.UserID) {
      // Đăng xuất -> xóa tất cả dữ liệu kick
      Object.keys(localStorage)
        .filter((key) => key.startsWith("kick"))
        .forEach((key) => localStorage.removeItem(key));

      setKickCount(0);
      setCountdown(0);
    }
  }, [isLogin]);

  // ============================
  // ĐẾM NGƯỢC
  // ============================
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        const next = prev - 1;
        if (next <= 0) {
          // Hết 2 tiếng: giữ nguyên số lần đạp
          if (infoUser?.UserID) {
            const keys = getLocalKeys(infoUser.UserID);
            localStorage.removeItem(keys.start);
          }
          return 0;
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown, infoUser?.UserID]);

  // ============================
  // NHẤN NÚT “ĐẠP”
  // ============================
  const handleKick = async () => {
    if (!infoUser?.UserID) return;
    const keys = getLocalKeys(infoUser.UserID);

    // Nếu hết thời gian hoặc chưa bắt đầu -> tạo session mới
    if (countdown <= 0) {
      try {
        const res = await fetch(`${API_URL}/kick/${infoUser.UserID}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });
        const data = await res.json();

        if (data.code === 200) {
          setKickCount(1);
          setCountdown(COUNTDOWN_TIME);
          localStorage.setItem(keys.start, Date.now());
          localStorage.setItem(keys.count, 1);
        }
      } catch (err) {
        console.error("Lỗi khi tạo session mới:", err);
      }
      return;
    }

    // Nếu vẫn còn thời gian -> cộng dồn
    try {
      const res = await fetch(`${API_URL}/kick/${infoUser.UserID}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await res.json();

      if (data.code === 200 && data.data?.KickCount !== undefined) {
        const newCount = data.data.KickCount;
        setKickCount(newCount);
        localStorage.setItem(keys.count, newCount);
      }
    } catch (err) {
      console.error("Lỗi khi cập nhật số lần đạp:", err);
    }
  };

  // ============================
  // FORMAT THỜI GIAN
  // ============================
  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m
      .toString()
      .padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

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
          textAlign: "center",
        }}
      >
        {countdown > 0 ? (
          <>
            Trong 2 tiếng gần nhất bé đã đạp <span>{kickCount}</span> lần
            <div style={{ marginTop: "5px", color: "#555", fontSize: "12px" }}>
              ⏳ Còn lại: {formatTime(countdown)}
            </div>
          </>
        ) : (
          <>
            {kickCount > 0 ? (
              <>
                <div>
                  Trong 2 tiếng vừa qua bé đã đạp <b>{kickCount}</b> lần
                </div>
                <div style={{ fontSize: "12px", color: "#666" }}>
                  ⏰ Đã hết 2 tiếng — nhấn 👣 để bắt đầu lại
                </div>
              </>
            ) : (
              <div>Bé chưa bắt đầu đạp — nhấn 👣 để bắt đầu theo dõi</div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
