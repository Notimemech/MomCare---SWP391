// src/pages/Blog/BlogDetails.js
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

export const BlogDetails = () => {
  const { id } = useParams();
  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [form, setForm] = useState({ userId: 1, content: "" }); // giả định userId=1

  useEffect(() => {
    // Lấy chi tiết bài viết
    fetch(`http://localhost:5000/api/blog/${id}`)
      .then((res) => res.json())
      .then((result) => {
        console.log("Blog API:", result);
        setBlog(result.data || null); // lấy đúng data
      })
      .catch((err) => console.error("Lỗi load blog:", err));

    // Lấy comment
    fetch(`http://localhost:5000/api/blog/${id}/comments`)
      .then((res) => res.json())
      .then((result) => {
        console.log("Comments API:", result);
        setComments(result.data || []); // đảm bảo là array
      })
      .catch((err) => console.error("Lỗi load comments:", err));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.content) return;

    await fetch(`http://localhost:5000/api/blog/${id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    setForm({ ...form, content: "" });

    // Reload comments
    fetch(`http://localhost:5000/api/blog/${id}/comments`)
      .then((res) => res.json())
      .then(setComments);
  };

  if (!blog) return <p className="text-center py-5">⏳ Đang tải...</p>;

  return (
    <div className="page-content bg-white">
      {/* Banner */}
      <div className="banner-wraper">
        <div
          className="page-banner"
          style={{ backgroundImage: "url(/assets/images/banner/img1.jpg)" }}
        >
          <div className="container">
            <div className="page-banner-entry text-center">
              <h1>{blog.Title}</h1>
              <nav aria-label="breadcrumb" className="breadcrumb-row">
                <ul className="breadcrumb">
                  <li className="breadcrumb-item">
                    <Link to="/">Home</Link>
                  </li>
                  <li className="breadcrumb-item">
                    <Link to="/blog">Blog</Link>
                  </li>
                  <li className="breadcrumb-item active">{blog.Title}</li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Nội dung */}
      <section className="section-area section-sp1">
        <div className="container">
          <div className="row">
            {/* Main content */}
            <div className="col-lg-8 col-md-7">
              <div className="blog-card blog-single">
                <div className="post-media">
                  <img
                    src={blog.Image || "/assets/images/blog/default/pic1.jpg"}
                    alt={blog.Title}
                  />
                </div>
                <div className="info-bx">
                  <ul className="media-post">
                    <li>
                      <i className="fa fa-calendar"></i>{" "}
                      {new Date(blog.CreatedAt).toLocaleDateString("vi-VN")}
                    </li>
                    <li>
                      <i className="fa fa-user"></i> {blog.Author || "Admin"}
                    </li>
                  </ul>
                  <h2 className="post-title">{blog.Title}</h2>
                  <p>{blog.Description}</p>
                </div>
              </div>

              {/* Comments */}
              <div className="comments-area" id="comments">
                <h4 className="comments-title">
                  Bình luận ({comments.length})
                </h4>
                <ol className="comment-list">
                  {comments.map((c) => (
                    <li key={c.CommentID} className="comment">
                      <div className="comment-body">
                        <div className="comment-author vcard">
                          <img
                            className="avatar photo"
                            src={
                              c.Avatar ||
                              "/assets/images/testimonials/default.jpg"
                            }
                            alt=""
                          />
                          <cite className="fn">{c.Username}</cite>
                        </div>
                        <p>{c.Content}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                {/* Comment Form */}
                <div className="comment-respond">
                  <h4 className="comment-reply-title">Để lại bình luận</h4>
                  <form className="comment-form" onSubmit={handleSubmit}>
                    <p className="comment-form-comment">
                      <textarea
                        name="content"
                        placeholder="Nội dung bình luận"
                        value={form.content}
                        onChange={(e) =>
                          setForm({ ...form, content: e.target.value })
                        }
                        required
                      />
                    </p>
                    <p className="form-submit">
                      <button type="submit" className="btn btn-primary">
                        Gửi bình luận
                      </button>
                    </p>
                  </form>
                </div>
              </div>
            </div>
            {Array.isArray(comments) && comments.length > 0 ? (
              comments.map((c) => (
                <li key={c.CommentID} className="comment">
                  <div className="comment-body">
                    <div className="comment-author vcard">
                      <img
                        className="avatar photo"
                        src={
                          c.Avatar || "/assets/images/testimonials/default.jpg"
                        }
                        alt=""
                      />
                      <cite className="fn">{c.Username}</cite>
                    </div>
                    <p>{c.Content}</p>
                  </div>
                </li>
              ))
            ) : (
              <p>Chưa có bình luận nào</p>
            )}

            {/* Sidebar */}
            <div className="col-lg-4 col-md-5 sticky-top">
              <aside className="side-bar">
                <div className="widget">
                  <h5 className="widget-title">Bài viết mới</h5>
                  <ul>
                    <li>
                      <Link to="/blog/1">Thực đơn cho mẹ bầu tháng thứ 3</Link>
                    </li>
                    <li>
                      <Link to="/blog/2">Các dấu hiệu cần đi khám ngay</Link>
                    </li>
                  </ul>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
