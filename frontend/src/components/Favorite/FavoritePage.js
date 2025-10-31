import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import api from "../../libs/api";
import toast from "react-hot-toast";
import { LuSearch, LuTrash2, LuRefreshCw, LuUndo2, LuTrash } from "react-icons/lu";

export const FavoritePage = () => {
  const { infoUser } = useAuth();

  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 10;
  const [dateRange, setDateRange] = useState("all");

  // 1. Hàm tải dữ liệu
  const fetchFavorites = useCallback(() => {
    if (!infoUser) {
      setFavorites([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    api
      .get(`/favorites/my-list/${infoUser.UserID}?dateRange=${dateRange}`)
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
  }, [infoUser, dateRange]);

  // 2. Tải dữ liệu
  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  // 3. Hàm xử lý Undo
  const handleUndo = (itemToUndo) => {
    toast.dismiss("undo-toast");
    api
      .post("/favorites/toggle", {
        userId: itemToUndo.UserID,
        contentId: itemToUndo.ContentID,
      })
      .then(() => {
        setFavorites((prevFavorites) => [itemToUndo, ...prevFavorites]);
        toast.success("Đã hoàn tác!");
      })
      .catch((error) => {
        toast.error("Lỗi khi hoàn tác!");
        console.error("Lỗi hoàn tác:", error);
      });
  };

  // 4. Hàm bỏ yêu thích (sử dụng toast.custom)
  const handleUnfavorite = (contentId) => {
    const itemToUndo = favorites.find((fav) => fav.ContentID === contentId);
    if (!itemToUndo) return;

    api
      .post("/favorites/toggle", {
        userId: itemToUndo.UserID,
        contentId: itemToUndo.ContentID,
      })
      .then((res) => {
        setFavorites((prevFavorites) =>
          prevFavorites.filter((fav) => fav.ContentID !== contentId)
        );

        // 4. Sử dụng toast.custom với style và icon
        toast.custom(
          (t) => (
            <div
              style={{
                display: t.visible ? 'flex' : 'none',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                backgroundColor: 'white',
                borderRadius: '8px',
                padding: '12px 16px',
                minWidth: '300px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                border: '1px solid #f0f0f0',
                transition: 'all 0.3s ease',
                opacity: t.visible ? 1 : 0,
                transform: t.visible ? 'translateY(0)' : 'translateY(20px)',
              }}
            >
              {/* Phần Icon và Text */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div 
                  style={{
                    width: '20px',
                    height: '20px',
                    backgroundColor: '#209f84',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    flexShrink: 0,
                  }}
                >
                  ✓
                </div>
                <span style={{ fontSize: '15px', fontWeight: 500, color: '#333' }}>
                  Đã bỏ yêu thích
                </span>
              </div>
              
              {/* Nút Hoàn tác (Đã thêm lại icon) */}
              <button
                onClick={() => handleUndo(itemToUndo)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '0',
                  margin: '0',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#565acf',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center', 
                  gap: '4px'            
                }}
              >
                <LuUndo2 size={14} /> {/* Thêm icon */}
                Hoàn tác
              </button>
            </div>
          ),
          {
            id: "undo-toast",
            duration: 5000,
            position: "bottom-right",
          }
        );

      })
      .catch((error) => {
        toast.error("Lỗi! Không thể bỏ yêu thích.");
      });
  };

  // 5. Hàm xóa tất cả
  const handleClearAll = () => {
    if (
      !window.confirm(
        `Bạn có chắc muốn xóa TẤT CẢ ${favorites.length} mục yêu thích không? Hành động này không thể hoàn tác.`
      )
    ) {
      return;
    }
    if (!infoUser) return;

    api
      .delete(`/favorites/clear/${infoUser.UserID}`)
      .then(() => {
        toast.success("Đã xóa tất cả mục yêu thích!");
        setFavorites([]);
      })
      .catch((err) => {
        console.error("Lỗi khi xóa tất cả:", err);
        toast.error("Không thể xóa tất cả.");
      });
  };

  // 6. Logic lọc
  const filteredFavorites = favorites.filter(
    (fav) =>
      fav.Title?.toLowerCase().includes(search.toLowerCase()) ||
      fav.CategoryName?.toLowerCase().includes(search.toLowerCase())
  );

  // 7. Logic phân trang
  const totalPages = Math.ceil(filteredFavorites.length / postsPerPage);
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredFavorites.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="page-content bg-white" style={{ paddingTop: "100px" }}>
      {/* Banner */}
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

      <section className="section-area section-sp1">
        <div className="container">
          {!infoUser ? (
             <p className="text-center py-5">
                Vui lòng <Link to="/login">đăng nhập</Link> để xem danh sách yêu thích.
             </p>
          ) : isLoading ? (
             <p className="text-center py-5">⏳ Đang tải...</p>
          ) : (
            <> 
              <div className="table-responsive scrollbar mt-4">
                  <div className="d-flex justify-content-between align-items-center mb-3 px-2 flex-wrap gap-2">
                    
                    <div
                      className="position-relative search-wrapper"
                      style={{ minWidth: 280, flex: 1 }}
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

                    <div className="d-flex gap-2">
                      <select
                        className="form-select"
                        style={{ width: "160px" }}
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value)}
                        disabled={isLoading}
                      >
                        <option value="all">Mọi lúc</option>
                        <option value="today">Hôm nay</option>
                        <option value="this_week">Tuần này</option>
                        <option value="this_month">Tháng này</option>
                      </select>
                      <button
                        className="btn btn-outline-secondary d-flex align-items-center"
                        onClick={fetchFavorites}
                        disabled={isLoading}
                        title="Tải lại danh sách"
                      >
                        <LuRefreshCw size={18} />
                      </button>
                      <button
                        className="btn btn-outline-danger d-flex align-items-center"
                        onClick={handleClearAll}
                        disabled={isLoading || favorites.length === 0} 
                        title="Xóa tất cả"
                      >
                        <LuTrash size={18} />
                      </button>
                    </div>
                  </div>

                  {filteredFavorites.length > 0 ? (
                    <>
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
                              <td className="align-middle">
                                <Link to={`/blog/${fav.ContentID}`}>
                                  <strong>{fav.Title}</strong>
                                </Link>
                                <br />
                                <small className="text-muted">
                                  ID: {fav.ContentID}
                                </small>
                              </td>
                              <td className="align-middle">
                                {fav.CategoryName}
                              </td>
                              <td className="align-middle">
                                {new Date(fav.CreatedAt).toLocaleString("vi-VN")}
                              </td>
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
                        </tbody>
                      </table>
                      
                      <div className="pagination-bx text-center mt-4">
                        <ul className="pagination justify-content-end">
                          <li
                            className={`page-item ${
                              currentPage === 1 ? "disabled" : ""
                            }`}
                            onClick={() => handlePageChange(currentPage - 1)}
                          >
                            <span className="page-link">«</span>
                          </li>
                          {totalPages > 0 &&
                            Array.from({ length: totalPages }, (_, index) => (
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
                              currentPage === totalPages || totalPages === 0
                                ? "disabled"
                                : ""
                            }`}
                            onClick={() => handlePageChange(currentPage + 1)}
                          >
                            <span className="page-link">»</span>
                          </li>
                        </ul>
                      </div>
                    </>
                  ) : (
                    <p className="text-center py-5">
                      {search
                        ? `Không tìm thấy kết quả cho "${search}".`
                        : "Bạn chưa có bài viết yêu thích nào."}
                    </p>
                  )}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};