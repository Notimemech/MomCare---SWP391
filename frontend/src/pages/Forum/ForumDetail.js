import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth"; // ✅ lấy hook useAuth
import toast from "react-hot-toast";
import "./forum.css";

export default function ForumDetail() {
  const [showAll, setShowAll] = useState(false);

  const { id } = useParams();
  const { infoUser } = useAuth(); // ✅ lấy thông tin người đăng nhập
  const [data, setData] = useState(null);
  const [reply, setReply] = useState("");

  useEffect(() => {
    fetch(`http://localhost:5000/api/qa/questions/${id}`)
      .then((res) => res.json())
      .then((data) => setData(data.data));
  }, [id]);

  const handleReply = async (e) => {
    e.preventDefault();

    if (!infoUser) {
      alert("Bạn cần đăng nhập để trả lời!");
      return;
    }

    const res = await fetch("http://localhost:5000/api/qa/answers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        userId: infoUser.UserID,
        questionId: id,
        content: reply,
      }),
    });

    const result = await res.json();
    if (!infoUser) {
      toast.error("Bạn cần đăng nhập để trả lời!");
      return;
    }

    if (result.success) {
      toast.success("Trả lời thành công!");
      setReply("");
      // cập nhật state tại chỗ, không reload
      setData((prev) => ({
        ...prev,
        answers: [
          {
            ...result.data,
            FullName: infoUser.FullName,
            CreatedAt: new Date().toISOString(),
          },
          ...prev.answers,
        ],
      }));
    } else {
      toast.error("Có lỗi xảy ra khi gửi trả lời!");
    }
  };
  if (!data) return <p className="forum-container">Đang tải...</p>;

  const q = data.question;

  return (
    <div className="forum-container" style={{ paddingTop: "140px" }}>
      {/* Câu hỏi */}
      <div className="main-question">
        <div className="main-question-header">
          <h2 className="main-question-title"> {q.Title}</h2>
        </div>
        <p className="main-question-content">{q.Content}</p>
        <div className="main-question-meta">
          <div className="user-info">
            <img
              src={
                q.Avatar?.startsWith("http")
                  ? q.Avatar
                  : `http://localhost:5000${q.Avatar}`
              }
              alt="avatar"
              className="user-avatar"
            />
            <span className="username">{q.FullName}</span>
            <span className="dot">•</span>
            <span className="date">
              {new Date(q.CreatedAt).toLocaleDateString("vi-VN")}
            </span>
          </div>
        </div>
      </div>

      {/* Danh sách câu trả lời */}
      <h3>💬 Câu trả lời ({data.answers.length})</h3>

      {data.answers.slice(0, showAll ? data.answers.length : 3).map((a) => (
        <div
          key={a.AnswerID}
          className={`answer-card ${a.IsAccepted ? "accepted" : ""}`}
        >
          {/* ✅ Thông tin người trả lời */}
          <div className="answer-header">
            <img
              src={
                a.Avatar?.startsWith("http")
                  ? a.Avatar
                  : `http://localhost:5000${a.Avatar}`
              }
              alt="avatar"
              className="answer-avatar"
            />
            <div>
              <strong>{a.Username || a.FullName}</strong>
              <p className="answer-meta">
                {new Date(a.CreatedAt).toLocaleDateString("vi-VN")}
              </p>
            </div>
          </div>

          {/* Nội dung */}
          <p>{a.Content}</p>
        </div>
      ))}
      {data.answers.length > 3 && (
        <button
          className="btn-toggle-answer"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll
            ? "Ẩn bớt bình luận"
            : `Xem thêm ${data.answers.length - 3} bình luận`}
        </button>
      )}

      {/* Form trả lời */}
      {!q.IsClosed && (
        <form onSubmit={handleReply} className="reply-form">
          <textarea
            placeholder="Nhập câu trả lời..."
            rows="4"
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            required
          ></textarea>
          <button type="submit" className="btn-primary">
            Gửi trả lời
          </button>
        </form>
      )}
    </div>
  );
}
