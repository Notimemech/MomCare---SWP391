import React, { useState } from "react";
import api from "../../../libs/api";
import toast from "react-hot-toast";

export const BanUserModal = ({ show, onClose, user, onSuccess }) => {
  const [banOption, setBanOption] = useState("temp_7_days");
  const [loading, setLoading] = useState(false);

  if (!show || !user) return null;

  const handleSubmit = async () => {
    let banUntil = null;
    const now = new Date();

    switch (banOption) {
      case "temp_1_day":
        banUntil = new Date(now.setDate(now.getDate() + 1));
        break;
      case "temp_7_days":
        banUntil = new Date(now.setDate(now.getDate() + 7));
        break;
      case "temp_30_days":
        banUntil = new Date(now.setDate(now.getDate() + 30));
        break;
      case "permanent":
        banUntil = new Date("9999-12-31T23:59:59");
        break;
      case "unban":
        banUntil = null;
        break;
      default:
        toast.error("Lựa chọn không hợp lệ");
        return;
    }

    setLoading(true);
    try {
      // API call, ví dụ /api/users/ban/123
      await api.patch(`/users/ban/${user.id}`, { banUntil: banUntil });

      const successMessage = banUntil
        ? "Khóa tài khoản thành công!"
        : "Mở khóa tài khoản thành công!";
      toast.success(successMessage);
      onSuccess(); // Gọi để đóng modal

    // --- SỬA LỖI: THÊM DẤU { VÀO ĐÂY ---
    } catch (error) { 
      console.error("Lỗi chi tiết khi khóa tài khoản:", error);
      
      // CẢI TIẾN VIỆC HIỂN THỊ LỖI
      // Thử lấy thông báo lỗi từ server (ví dụ: "Bạn không thể tự khóa tài khoản của mình.")
      const serverMessage = error.response?.data?.message;

      if (serverMessage) {
        toast.error(serverMessage);
      } else {
        toast.error("Đã xảy ra lỗi. Vui lòng kiểm tra console.");
      }
    // --- KẾT THÚC SỬA LỖI ---

    } finally {
      setLoading(false);
    }
  };

  return (
    // Modal Backdrop
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1050,
      }}
    >
      {/* Modal Dialog */}
      <div style={{ margin: 0, width: "100%", maxWidth: "450px" }}>
        {/* Modal Content */}
        <div
          style={{
            backgroundColor: "white",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          }}
        >
          {/* Modal Header */}
          <div
            style={{
              padding: "1rem 1.5rem",
              borderBottom: "1px solid #dee2e6",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <h5 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 500 }}>
              Xử lý tài khoản: {user.username}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              style={{
                border: "none",
                background: "transparent",
                fontSize: "1.5rem",
              }}
            ></button>
          </div>
          {/* Modal Body */}
          <div style={{ padding: "1.5rem" }}>
            <p>Chọn hành động cho tài khoản này (ID: {user.id}):</p>
            <div className="form-check mb-2">
              <input
                type="radio"
                id="ban_7_days"
                name="banOption"
                className="form-check-input"
                value="temp_7_days"
                checked={banOption === "temp_7_days"}
                onChange={(e) => setBanOption(e.target.value)}
              />
              <label htmlFor="ban_7_days" className="form-check-label">
                Khóa 7 ngày
              </label>
            </div>
            <div className="form-check mb-2">
              <input
                type="radio"
                id="ban_1_day"
                name="banOption"
                className="form-check-input"
                value="temp_1_day"
                checked={banOption === "temp_1_day"}
                onChange={(e) => setBanOption(e.target.value)}
              />
              <label htmlFor="ban_1_day" className="form-check-label">
                Khóa 1 ngày
              </label>
            </div>
            <div className="form-check mb-2">
              <input
                type="radio"
                id="ban_30_days"
                name="banOption"
                className="form-check-input"
                value="temp_30_days"
                checked={banOption === "temp_30_days"}
                onChange={(e) => setBanOption(e.target.value)}
              />
              <label htmlFor="ban_30_days" className="form-check-label">
                Khóa 30 ngày
              </label>
            </div>
            <div className="form-check mb-2">
              <input
                type="radio"
                id="ban_perm"
                name="banOption"
                className="form-check-input"
                value="permanent"
                checked={banOption === "permanent"}
                onChange={(e) => setBanOption(e.target.value)}
              />
              <label
                htmlFor="ban_perm"
                className="form-check-label text-danger fw-bold"
              >
                Khóa vĩnh viễn
              </label>
            </div>
            <hr />
            <div className="form-check">
              <input
                type="radio"
                id="unban"
                name="banOption"
                className="form-check-input"
                value="unban"
                checked={banOption === "unban"}
                onChange={(e) => setBanOption(e.target.value)}
              />
              <label
                htmlFor="unban"
                className="form-check-label text-success fw-bold"
              >
                Mở khóa tài khoản
              </label>
            </div>
          </div>
          {/* Modal Footer */}
          <div
            style={{
              padding: "1rem 1.5rem",
              borderTop: "1px solid #dee2e6",
              display: "flex",
              justifyContent: "flex-end",
              gap: "0.5rem",
            }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? "Đang xử lý..." : "Xác nhận"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};