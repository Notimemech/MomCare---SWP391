// src/pages/Favorite/FavoritePage.js
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth"; 
import api from "../../libs/api"; 
import toast from "react-hot-toast";
import { LuSearch, LuTrash2 } from "react-icons/lu"; // Thêm icon

export const FavoritePage = () => {
  const { infoUser } = useAuth();
  
  // State cho dữ liệu
  const [favorites, setFavorites] = useState([]); // Giữ *tất cả* bài yêu thích
  const [isLoading, setIsLoading] = useState(true);
  
  // State cho UI
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 10; // Hiển thị 10 bài mỗi trang

  // 1. Hàm tải dữ liệu
  const fetchFavorites = () => {
    if (infoUser) {
      setIsLoading(true);
      api
        .get(`/favorites/my-list/${infoUser.UserID}`)
        .then((res) => {
          setFavorites(res.data || []);
          setCurrentPage(1); 
        })
        .catch((err) => {
          console.error("Lỗi tải danh sách yêu thích:", err);
          toast.error("Không thể tải danh sách.");
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  };

  // 2. Tải dữ liệu khi có infoUser
  useEffect(() => {
    fetchFavorites();
  }, [infoUser]);

  // 3. Hàm xử lý bỏ yêu thích
  const handleUnfavorite = async (contentId) => {
    if (!window.confirm("Bạn có chắc muốn bỏ yêu thích bài viết này?")) {
      return;
    }
    
    try {
      await api.post("/favorites/toggle", {
        userId: infoUser.UserID,
        contentId: contentId,
      });
      toast.success("Đã bỏ yêu thích");
      // Cập nhật UI ngay lập tức
      setFavorites(prevFavorites => 
        prevFavorites.filter(fav => fav.ContentID !== contentId)
      );
    } catch (error) {
      toast.error("Lỗi! Không thể bỏ yêu thích.");
    }
  };

  // 4. Logic lọc (search)
  const filteredFavorites = favorites.filter(
    (fav) =>
      fav.Title?.toLowerCase().includes(search.toLowerCase()) ||
      fav.CategoryName?.toLowerCase().includes(search.toLowerCase())
  );

  // 5. Logic phân trang (pagination)
  const totalPages = Math.ceil(filteredFavorites.length / postsPerPage);
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredFavorites.slice(indexOfFirstPost, indexOfLastPost);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="page-content bg-white" style={{ paddingTop: "100px" }}>
      {/* ... (Banner giữ nguyên) ... */}
      <div className="banner-wraper">
        <div
          className="page-banner"
          style={{ backgroundImage: "url(/assets/images/banner/img1.jpg)" }}
        >
          <div className="container">
            <div className="page-banner-entry text-center">
              <h1>Bài viết yêu thích</h1>
              <nav aria-label="breadcrumb" className="breadcrumb-row">
                <ul className="breadcrumb">
                  <li className="breadcrumb-item">
                    <Link to="/">Home</Link>
                  </li>
                  <li className="breadcrumb-item active">Yêu thích</li>
                </ul>
              </nav>
            </div>
          </div>
        </div>
      </div>

      {/* --- NỘI DUNG MỚI (DẠNG BẢNG) --- */}
      <section className="section-area section-sp1">
        <div className="container">
          {isLoading && <p className="text-center py-5">⏳ Đang tải...</p>}

          {!isLoading && favorites.length === 0 && (
            <p className="text-center py-5">
              Bạn chưa có bài viết yêu thích nào.
            </p>
          )}

          {!isLoading && favorites.length > 0 && (
            <div className="table-responsive scrollbar mt-4">
              {/* Thanh tìm kiếm */}
              <div className="d-flex justify-content-start mb-3 px-2">
                <div
                  className="position-relative search-wrapper"
                  style={{ width: 280 }}
                >
                  <LuSearch className="position-absolute top-50 translate-middle-y ms-3 text-gray-400" />
                  <input
                    type="text"
                    className="form-control ps-5 py-2 rounded-pill"
                    placeholder="Tìm theo tiêu đề, danh mục..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Bảng danh sách */}
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Bài viết</th>
                    <th>Danh mục</th>
                    <th>Ngày thích</th>
                    <th className="text-end">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {currentPosts.map((fav) => (
                    <tr key={fav.ContentID}>
                      {/* Cột Bài viết */}
                      <td className="align-middle">
                        <Link to={`/blog/${fav.ContentID}`}>
                          <strong>{fav.Title}</strong>
                        </Link>
                        <br />
                        <small className="text-muted">ID: {fav.ContentID}</small>
                      </td>
                      
                      {/* Cột Danh mục */}
                      <td className="align-middle">
                        {fav.CategoryName}
                      </td>

                      {/* Cột Ngày thích */}
                      <td className="align-middle">
                        {new Date(fav.CreatedAt).toLocaleString("vi-VN")}
                      </td>
                      
                      {/* Cột Hành động */}
                      <td className="text-end align-middle">
                        <button
                          className="btn btn-sm btn-outline-danger"
                          title="Bỏ yêu thích"
                          onClick={() => handleUnfavorite(fav.ContentID)}
                        >
                          <LuTrash2 size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  
                  {currentPosts.length === 0 && (
                    <tr>
                        <td colSpan="4" className="text-center text-muted py-3">
                            Không tìm thấy kết quả.
                        </td>
                    </tr>
                  )}
                  
                </tbody>
              </table>
              
              {/* Thanh phân trang */}
              {totalPages > 1 && (
                <div className="pagination-bx text-center mt-4">
                  <ul className="pagination justify-content-center">
                    <li
                      className={`page-item ${
                        currentPage === 1 ? "disabled" : ""
                      }`}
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
          )}
        </div>
      </section>
    </div>
  );
};