import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./forum.css";
import { useAuth } from "../../hooks/useAuth";
import toast from "react-hot-toast";

export default function ForumDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { infoUser } = useAuth();

  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);

  const getRoleLabel = (roleId) => {
    switch (roleId) {
      case 2:
        return "🎓 Expert";
      case 3:
        return "👑 Admin";
      default:
        return null;
    }
  };

  const fetchDetail = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/qa/questions/${id}`);
      const data = await res.json();

      if (data.success && data.data) {
        const allAnswers = data.data.answers || [];
        const sortedAnswers = allAnswers.sort((a, b) => {
          const aPriority = a.RoleID === 2 || a.RoleID === 3 ? 1 : 0;
          const bPriority = b.RoleID === 2 || b.RoleID === 3 ? 1 : 0;
          if (aPriority !== bPriority) return bPriority - aPriority;
          return new Date(a.CreatedAt) - new Date(b.CreatedAt);
        });
        setQuestion(data.data.question);
        setAnswers(sortedAnswers);
      }
    } catch (err) {
      console.error("Lỗi tải chi tiết:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!infoUser) {
      toast.error("Vui lòng đăng nhập để trả lời!");
      setTimeout(() => navigate("/login"), 1200);
      return;
    }
    if (!reply.trim()) return toast.error("Vui lòng nhập nội dung!");

    setSending(true);
    try {
      const res = await fetch("http://localhost:5000/api/qa/answers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          questionId: id,
          userId: infoUser.UserID,
          content: reply,
        }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Đã gửi câu trả lời!");
        setReply("");
        fetchDetail();
      } else {
        toast.error("Gửi thất bại, thử lại sau!");
      }
    } catch (err) {
      console.error(err);
      toast.error("Lỗi kết nối server!");
    } finally {
      setSending(false);
    }
  };

  if (loading) return <p>Đang tải dữ liệu...</p>;
  if (!question) return <p>Không tìm thấy câu hỏi.</p>;

  return (
    <div className="forum-detail-page" style={{ paddingTop: "100px" }}>
      <div className="forum-container">
        {/* ---------- Câu hỏi chính ---------- */}
        <div className="main-question-card">
          <h2 className="main-question-title">{question.Title}</h2>
          <p className="main-question-content">{question.Content}</p>
          <div className="main-question-meta">
            <img
              src={
                question.Avatar ||
                "https://cdn-icons-png.flaticon.com/512/149/149071.png"
              }
              alt="avatar"
              className="user-avatar"
            />
            <span className="username">{question.Username}</span>
            <span className="dot">•</span>
            <span className="date">
              {new Date(question.CreatedAt).toLocaleDateString("vi-VN")}
            </span>
          </div>
        </div>

        {/* ---------- Danh sách câu trả lời ---------- */}
        <h3 className="answer-title">💬 {answers.length} câu trả lời</h3>

        <div className="answers-list">
          {answers.length === 0 ? (
            <p>Chưa có câu trả lời nào.</p>
          ) : (
            answers.map((a) => (
              <div
                key={a.AnswerID}
                className={`answer-card ${
                  a.RoleID === 2 || a.RoleID === 3 ? "highlight-answer" : ""
                }`}
              >
                <div className="answer-header">
                  <img
                    src={
                      a.Avatar ||
                      "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                    }
                    alt="avatar"
                    className="user-avatar"
                  />
                  <span className="username">
                    {a.Username}
                    {getRoleLabel(a.RoleID) && (
                      <span className="role-badge">
                        {getRoleLabel(a.RoleID)}
                      </span>
                    )}
                  </span>
                  <span className="dot">•</span>
                  <span className="date">
                    {new Date(a.CreatedAt).toLocaleDateString("vi-VN")}
                  </span>
                </div>

                <div className="answer-content">{a.Content}</div>
              </div>
            ))
          )}
        </div>

        {/* ---------- Form trả lời ---------- */}
        <form onSubmit={handleReply} className="reply-form">
          <textarea
            placeholder="Nhập câu trả lời của bạn..."
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows="4"
          ></textarea>
          <button type="submit" disabled={sending}>
            {sending ? "Đang gửi..." : "Gửi câu trả lời"}
          </button>
        </form>
      </div>
    </div>
  );
}
