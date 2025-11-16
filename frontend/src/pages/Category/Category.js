import { useEffect, useState } from "react";
import { Link, NavLink, useParams } from "react-router-dom";

export const CategoryPage = () => {
  const [category, setCategory] = useState([]);
  const [blogList, setBlogList] = useState([]);
  const categoryId = useParams().id;

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/blog`
        );
        const data = await res.json();
        const blogListFilter = data.data.filter(
          (blog) => blog.CategoryID === Number(categoryId)
        );
        setBlogList(blogListFilter);
      } catch (err) {
        console.error("Fetch blogs error:", err);
      }
    };

    fetchBlogs();
  }, [categoryId]);

  const decodeHTML = (html) => {
    const txt = document.createElement("textarea");
    txt.innerHTML = html;
    return txt.value;
  };

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_URL}/category`)
      .then((res) => res.json())
      .then((result) => {
        setCategory(result.data);
      });
  }, []);

  return (
    <div className="container py-5">
      <h2 className="text-center mb-5 fw-bold">Danh mục</h2>

      <div className="row g-4">
        {category.map((item) => (
          <div key={item.CategoryID} className="col-12 col-sm-6 col-lg-4">
            <NavLink to={`/category/${item.CategoryID}`}>
              <div
                className="card h-100 text-center border-0 shadow-sm"
                style={{ borderRadius: "15px" }}
              >
                <div
                  className="card-body d-flex align-items-center justify-content-center"
                  style={{ gap: "10px" }}
                >
                  <img
                    src={item.Image}
                    alt={item.Title}
                    className="mb-3"
                    style={{
                      width: "60px",
                      height: "60px",
                      padding: "5px",
                      objectFit: "contain",
                      borderRadius: "50%",
                    }}
                  />
                  <p style={{ fontSize: "18px", color: "black" }}>
                    {item.Title}
                  </p>
                </div>
              </div>
            </NavLink>
          </div>
        ))}
      </div>

      <div className="row" style={{paddingTop: "100px"}}>
        {blogList.map((blog) => (
          <div key={blog.ContentID} className="col-lg-4 col-md-6 mb-4">
            <div className="blog-card">
              <div className="post-media">
                <Link to={`/blog/${blog.ContentID}`}>
                  <img
                    src={
                      blog.Image || "/assets/images/blog/blog-grid/pic1.jpg"
                    }
                    alt={blog.Title}
                  />
                </Link>
              </div>
              <div className="post-info">
                <ul className="post-meta">
                  <li>
                    <i className="fa fa-calendar"></i>{" "}
                    {new Date(blog.CreatedAt).toLocaleDateString("vi-VN")}
                  </li>
                  <li className="author">
                    <i className="fa fa-user"></i> {blog.Author || "Admin"}
                  </li>
                </ul>
                <h5 className="post-title">
                  <Link to={`/blog/${blog.ContentID}`}>{blog.Title}</Link>
                </h5>
                <p>
                  {decodeHTML(blog?.Description?.replace(/<[^>]*>/g, '') || '').slice(0, 60)}...
                </p>


                <Link to={`/blog/${blog.ContentID}`} className="btn-link">
                  Đọc thêm
                </Link>
              </div>
            </div>
          </div>
        ))}

        {(blogList.length === 0 && categoryId) && (
          <p className="text-center">Chưa có bài viết</p>
        )}
      </div>
    </div>
  );
};