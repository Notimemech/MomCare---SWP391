// src/pages/Blog/BlogDetails.js
import { CommentList } from "./CommentList";
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth"; // <-- THÊM MỚI

export const BlogDetails = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const { infoUser } = useAuth(); // <-- THÊM MỚI
  const [newCommentContent, setNewCommentContent] = useState(""); // <-- THÊM MỚI

  const loadComments = () => {
    // SỬA: Dùng API route mới từ comment.route.js
    fetch(`${process.env.REACT_APP_API_URL}/comments/${id}/comments`)
      .then((res) => res.json())
      .then((result) => setComments(result.data || []))
      .catch((err) => console.error("Lỗi load comments:", err));
  };

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_URL}/blog/${id}`)
      .then((res) => res.json())
      .then((result) => setBlog(result.data || null))
      .catch((err) => console.error("Lỗi load blog:", err));

    loadComments();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newCommentContent.trim()) return;

    // SỬA: Gửi cookie và gọi đúng API
    await fetch(
      `${process.env.REACT_APP_API_URL}/comments/${id}/comments`, // SỬA: API route
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // THÊM MỚI: Bắt buộc để gửi cookie
        body: JSON.stringify({
          content: newCommentContent,
          // Xóa userId, backend sẽ tự lấy từ token
        }),
      }
    );

    setNewCommentContent("");
    loadComments();
  };

  if (!blog) return <p className="text-center py-5">⏳ Đang tải...</p>;

  return (
    <div className="page-content bg-white">
      {/* (Phần Banner giữ nguyên) */}
      <div className="banner-wraper">
        <div
          className="page-banner"
          style={{ backgroundImage: "url(/assets/images/banner/img1.jpg)" }}
        >
          {/* ... (nội dung banner) ... */}
        </div>
      </div>

      <section className="section-area section-sp1">
        <div className="container">
          <div className="row">
            <div className="col-lg-8 col-md-7">
              {/* (Phần Article giữ nguyên) */}
              <article className="blog-single">
                {/* ... (nội dung bài viết) ... */}
              </article>

              {/* Khu vực bình luận */}
              <div className="comments-area" id="comments">
                <h4 className="comments-title">
                  Bình luận ({comments.length})
                </h4>

                <CommentList
                  comments={comments}
                  postId={id}
                  reloadComments={loadComments} // SỬA: Truyền hàm
                />

                {/* Form bình luận gốc */}
                {/* SỬA: Ẩn/hiện form dựa trên đăng nhập */}
                {infoUser ? (
                  <div className="comment-respond mt-4">
                    <h4 className="comment-reply-title">Để lại bình luận</h4>
                    <form className="comment-form" onSubmit={handleSubmit}>
                      <p className="comment-form-comment">
                        <textarea
                          name="content"
                          placeholder="Nội dung bình luận"
                          value={newCommentContent} // SỬA
                          onChange={(e) =>
                            setNewCommentContent(e.target.value) // SỬA
                          }
                          required
                        />
                      </p>
                      <p className="form-submit">
                        <input
                          type="submit"
                          className="submit"
                          value="Gửi bình luận"
                        />
                      </p>
                    </form>
                  </div>
                ) : (
                  <p className="text-center mt-4 border p-3 rounded">
                    Vui lòng <Link to="/login">đăng nhập</Link> để bình luận.
                  </p>
                )}
              </div>
            </div>

            {/* (Phần Sidebar giữ nguyên) */}
            <div className="col-lg-4 col-md-5 sticky-top">
              {/* ... (nội dung sidebar) ... */}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};