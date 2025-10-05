// src/pages/Blog/BlogGrid.js
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export const BlogGrid = () => {
  const [blogs, setBlogs] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 6;

  useEffect(() => {
    fetch("http://localhost:5000/api/blog")
      .then((res) => res.json())
      .then((data) => {
        setBlogs(data.data || []); // đảm bảo blogs luôn là mảng
      })
      .catch((err) => console.error("Fetch error:", err));
  }, []);

  // Tính toán phân trang
  const totalPages = Math.ceil(blogs.length / postsPerPage);
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = blogs.slice(indexOfFirstPost, indexOfLastPost);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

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
            {currentPosts.map((blog) => (
              <div key={blog.ContentID} className="col-lg-4 col-md-6 mb-4">
                <div className="blog-card style-1">
                  <div className="post-media">
                    <Link to={`/blog/${blog.ContentID}`}>
                      <img
                        src={
                          blog.Image || "/assets/images/blog/blog-grid/pic1.jpg"
                        }
                        alt={blog.Title}
                      />
                    </Link>
                    <div className="overlay-icon">
                      <Link to={`/blog/${blog.ContentID}`}>
                        <i className="la la-plus"></i>
                      </Link>
                    </div>
                  </div>
                  <div className="post-info">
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
                    <Link to={`/blog/${blog.ContentID}`} className="btn-link">
                      Đọc thêm
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            {blogs.length === 0 && (
              <p className="text-center">⏳ Đang tải bài viết...</p>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination-bx text-center">
              <ul className="pagination">
                <li
                  className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  <span className="page-link">«</span>
                </li>
                {Array.from({ length: totalPages }, (_, index) => (
                  <li
                    key={index}
                    className={`page-item ${
                      currentPage === index + 1 ? "active" : ""
                    }`}
                    onClick={() => handlePageChange(index + 1)}
                  >
                    <span className="page-link">{index + 1}</span>
                  </li>
                ))}
                <li
                  className={`page-item ${
                    currentPage === totalPages ? "disabled" : ""
                  }`}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  <span className="page-link">»</span>
                </li>
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
