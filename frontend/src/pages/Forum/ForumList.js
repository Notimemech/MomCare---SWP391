import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ForumAskModal from "./ForumAskModal";
import { useAuth } from "../../hooks/useAuth";
import toast from "react-hot-toast";
import "./forum.css";

export default function ForumList() {
  const { infoUser } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchQuestions = async (page = 1) => {
    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:5000/api/qa/questions?page=${page}&limit=10`
      );
      const data = await res.json();
      if (data.success) {
        const list = Array.isArray(data.data)
          ? data.data
          : data.data?.data || [];
        setQuestions(list);
        // 🧮 Tính tổng số trang nếu backend có trả totalCount
        if (data.totalCount) setTotalPages(Math.ceil(data.totalCount / 10));
        else setTotalPages(5); // fallback ước lượng nếu backend chưa hỗ trợ
      }
    } catch (err) {
      console.error("Lỗi tải câu hỏi:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions(page);
  }, [page]);

  const handleOpenModal = () => {
    if (!infoUser) {
      toast.error("Vui lòng đăng nhập để đặt câu hỏi!");
      return;
    }
    setShowModal(true);
  };

  return (
    <div className="forum-container" style={{ paddingTop: "100px" }}>
      <div className="forum-header">
        <h1 className="forum-title">💬 Diễn đàn Hỏi đáp</h1>
        <button onClick={handleOpenModal} className="btn-primary">
          + Đặt câu hỏi
        </button>
      </div>

      {loading ? (
        <p>Đang tải câu hỏi...</p>
      ) : questions.length === 0 ? (
        <p>Không có câu hỏi nào.</p>
      ) : (
        <>
          <div className="forum-list">
            {questions.map((q) => (
              <Link
                to={`/forum/${q.QuestionID}`}
                key={q.QuestionID}
                className="question-item"
              >
                <div className="question-content">
                  <h3 className="question-title">{q.Title}</h3>
                  <p className="question-desc">{q.Content}</p>
                  <div className="question-footer">
                    <div className="user-info">
                      <img
                        src={
                          q.Avatar ||
                          "https://cdn-icons-png.flaticon.com/512/149/149071.png"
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
                    <div className="meta-right">
                      <span className="answer-count">
                        💭 {q.AnswerCount} câu trả lời
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* 🔹 Phân trang */}
          <div className="pagination">
            <button disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
              « Trước
            </button>
            <span>
              Trang {page} / {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Sau »
            </button>
          </div>
        </>
      )}

      {showModal && (
        <ForumAskModal
          onClose={() => setShowModal(false)}
          onSuccess={() => fetchQuestions(page)}
        />
      )}
    </div>
  );
}
