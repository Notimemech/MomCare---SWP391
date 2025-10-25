// src/pages/Blog/SearchResults.js
import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../../libs/api";
import { FavoriteButton } from "../../components/Favorite/FavoriteButton";
import { LuFileText, LuMessageSquare } from "react-icons/lu";

// 🧩 Giải mã HTML (loại bỏ thẻ HTML trong mô tả)
const decodeHTML = (html) => {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
};

export const SearchResultsPage = () => {
  const [results, setResults] = useState({ blogs: [], questions: [] });
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q");

  useEffect(() => {
    if (!query) {
      setResults({ blogs: [], questions: [] });
      setLoading(false);
      return;
    }

    const fetchResults = async () => {
      setLoading(true);
      try {
        // 🔹 Gọi song song 2 API: Blog và QA (Forum)
        const [blogRes, qaRes] = await Promise.all([
          api.get(`/blog?q=${encodeURIComponent(query)}`),
          api.get(`/qa/questions/search?q=${encodeURIComponent(query)}`),
        ]);

        console.log("📘 Blog results:", blogRes.data);
        console.log("💬 QA results:", qaRes.data);

        // ✅ Xử lý dữ liệu an toàn cho cả 2 loại kết quả
        setResults({
          blogs: Array.isArray(blogRes.data)
            ? blogRes.data
            : blogRes.data?.data || [],
          questions: Array.isArray(qaRes.data)
            ? qaRes.data
            : qaRes.data?.data || [],
        });
      } catch (err) {
        console.error("Fetch search results error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  const noBlogResults = !results.blogs || results.blogs.length === 0;
  const noQaResults = !results.questions || results.questions.length === 0;

  return (
    <div className="page-content bg-white">
      {/* 🟣 Banner */}
      <div className="banner-wraper">
        <div
          className="page-banner"
          style={{ backgroundImage: "url(/assets/images/banner/img1.jpg)" }}
        >
          <div className="container">
            <div className="page-banner-entry text-center">
              <h1>Kết quả tìm kiếm</h1>
              <nav aria-label="breadcrumb" className="breadcrumb-row">
                <ul className="breadcrumb">
                  <li className="breadcrumb-item">
                    <Link to="/">Home</Link>
                  </li>
                  <li className="breadcrumb-item active">Tìm kiếm</li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* 🟣 Nội dung kết quả */}
      <section className="section-area section-sp1 blog-area position-relative">
        <div className="container">
          <h3 className="mb-4">
            Kết quả tìm kiếm cho:{" "}
            <span className="text-primary">"{query}"</span>
          </h3>

          {/* Loading */}
          {loading && <p className="text-center">Đang tìm kiếm...</p>}

          {/* Không có kết quả */}
          {!loading && noBlogResults && noQaResults && (
            <p className="text-center">
              Không tìm thấy kết quả nào phù hợp với từ khóa "{query}".
            </p>
          )}

          {/* 🟣 Blog Section */}
          {!loading && !noBlogResults && (
            <div className="mb-5">
              <h4 className="text-secondary d-flex align-items-center">
                <LuFileText className="me-2" /> Bài viết Blog
              </h4>
              <hr />
              <div className="row">
                {results.blogs.map((blog) => (
                  <div key={blog.ContentID} className="col-lg-4 col-md-6 mb-4">
                    <div className="blog-card">
                      <div className="post-media" style={{ position: "relative" }}>
                        <Link to={`/blog/${blog.ContentID}`}>
                          <img
                            src={
                              blog.Image ||
                              "/assets/images/blog/blog-grid/pic1.jpg"
                            }
                            alt={blog.Title}
                          />
                        </Link>
                        <FavoriteButton contentId={blog.ContentID} />
                      </div>
                      <div className="post-info">
                        <ul className="post-meta">
                          <li>
                            <i className="fa fa-calendar"></i>{" "}
                            {new Date(blog.CreatedAt).toLocaleDateString("vi-VN")}
                          </li>
                          <li className="author">
                            <i className="fa fa-user"></i>{" "}
                            {blog.Author || "Admin"}
                          </li>
                        </ul>
                        <h5 className="post-title">
                          <Link to={`/blog/${blog.ContentID}`}>
                            {blog.Title}
                          </Link>
                        </h5>
                        <p>
                          {decodeHTML(
                            blog?.Description?.replace(/<[^>]*>/g, "") || ""
                          ).slice(0, 60)}
                          ...
                        </p>
                        <Link
                          to={`/blog/${blog.ContentID}`}
                          className="btn-link"
                        >
                          Đọc thêm
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 🟣 QA (Forum / FAQs) Section */}
          {!loading && !noQaResults && (
            <div className="mb-5">
              <h4 className="text-secondary d-flex align-items-center">
                <LuMessageSquare className="me-2" /> Câu hỏi Forum / FAQs
              </h4>
              <hr />
              <div className="list-group">
                {results.questions.map((qa) => (
                  <Link
                    key={qa.QuestionID}
                    to={`/forum/${qa.QuestionID}`}
                    className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <h6 className="mb-1">{qa.Title}</h6>
                      <small className="text-muted">
                        Đăng bởi {qa.Username || "Người dùng ẩn"} -{" "}
                        {new Date(qa.CreatedAt).toLocaleDateString("vi-VN")}
                      </small>
                    </div>
                    <span className="badge bg-primary rounded-pill">
                      {qa.AnswerCount} trả lời
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
