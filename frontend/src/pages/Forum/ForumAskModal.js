import React, { useState, useRef } from "react";
import "./forum.css";
import { useAuth } from "../../hooks/useAuth";
import toast from "react-hot-toast";

export default function ForumAskModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ title: "", content: "" });
  const [loading, setLoading] = useState(false);
  const { infoUser } = useAuth();
  const modalRef = useRef(null);

  // ✅ Đóng modal khi click ra ngoài
  const handleBackdropClick = (e) => {
    if (e.target === modalRef.current) {
      onClose();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!infoUser) {
      toast.error("Bạn cần đăng nhập để đặt câu hỏi!");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/qa/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          userId: infoUser.UserID,
          title: form.title,
          content: form.content,
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Thêm câu hỏi thành công!");
        onSuccess?.(data.data);
        onClose();
      } else {
        toast.error("Có lỗi xảy ra khi đăng bài!");
      }
    } catch (err) {
      console.error("Lỗi gửi câu hỏi:", err);
      toast.error("Không thể gửi câu hỏi, thử lại sau!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      ref={modalRef}
      onClick={handleBackdropClick}
    >
      <div className="modal-box">
        <h2>💡 Đặt câu hỏi</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Tiêu đề"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <textarea
            placeholder="Nội dung câu hỏi"
            rows="4"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            required
          ></textarea>

          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={loading}>
              Hủy
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ minWidth: "70px" }}
            >
              {loading ? "Đang gửi..." : "Gửi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
