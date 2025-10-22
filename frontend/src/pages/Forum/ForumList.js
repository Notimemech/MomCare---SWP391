// frontend/src/pages/Forum/ForumList.js
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import ForumAskModal from "./ForumAskModal";
import { useAuth } from "../../hooks/useAuth";
import toast from "react-hot-toast";
import "./forum.css";

export default function ForumList() {
  const navigate = useNavigate();
  const { infoUser } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sort, setSort] = useState("newest"); // newest | mostAnswered
  const limit = 10;

  const fetchQuestions = async (page = 1, sortVal = sort) => {
    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:5000/api/qa/questions?page=${page}&limit=${limit}&sort=${sortVal}`
      );
      const data = await res.json();
      if (data.success) {
        const list = Array.isArray(data.data) ? data.data : [];
        setQuestions(list);
        if (data.totalCount) setTotalPages(Math.ceil(data.totalCount / limit));
        else setTotalPages(1);
      }
    } catch (err) {
      console.error("Lỗi tải câu hỏi:", err);
      toast.error("Không thể tải danh sách câu hỏi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions(page, sort);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, sort]);

  const handleOpenModal = () => {
    console.log(">>> Click đặt câu hỏi, infoUser =", infoUser);

    if (!infoUser || !infoUser?.UserID) {
      toast.error("Vui lòng đăng nhập để tiếp tục", { duration: 800 });
      navigate("/login");
      return;
    }

    setShowModal(true);
  };

  return (
    <div className="forum-list-page" style={{ paddingTop: "100px" }}>
      <div className="forum-list-container">
        <div className="forum-header">
          <h1 className="forum-title">💬 Diễn đàn Hỏi đáp</h1>
          <div style={{ display: "flex", gap: 12 }}>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Mới nhất</option>
              <option value="mostAnswered">Nhiều câu trả lời nhất</option>
            </select>
            <button onClick={handleOpenModal} className="btn-primary">
              + Đặt câu hỏi
            </button>
          </div>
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
                        <span className="username">{q.Username}</span>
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

            <div className="pagination">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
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
            onSuccess={() => {
              setPage(1);
              fetchQuestions(1, sort);
            }}
          />
        )}
      </div>
    </div>
  );
}
