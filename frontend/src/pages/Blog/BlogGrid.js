// src/pages/Blog/BlogGrid.js
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export const BlogGrid = () => {
  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/blog") // API trả về danh sách Content
      .then((res) => res.json())
      .then(setBlogs)
      .catch((err) => console.error("Lỗi load blog:", err));
  }, []);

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
              <h1>Blog Grid</h1>
              <nav aria-label="breadcrumb" className="breadcrumb-row">
                <ul className="breadcrumb">
                  <li className="breadcrumb-item">
                    <Link to="/">Home</Link>
                  </li>
                  <li className="breadcrumb-item active">Blog Grid</li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* Blog list */}
      <section className="section-area section-sp1">
        <div className="container">
          <div className="row">
            {blogs.map((blog) => (
              <div key={blog.ContentID} className="col-lg-4 col-md-6 mb-4">
                <div className="recent-news">
                  <div className="action-box">
                    <img
                      src={
                        blog.Image || "/assets/images/blog/blog-grid/pic1.jpg"
                      }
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
                    <h5 className="post-title">
                      <Link to={`/blog/${blog.ContentID}`}>{blog.Title}</Link>
                    </h5>
                    <p>{blog.Description?.slice(0, 100)}...</p>
                    <div className="post-extra">
                      <Link to={`/blog/${blog.ContentID}`} className="btn-link">
                        Đọc thêm
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {blogs.length === 0 && (
              <p className="text-center">⏳ Đang tải bài viết...</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
