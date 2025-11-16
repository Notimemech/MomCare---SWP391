import React, { useEffect, useState } from "react";
import { LuSearch, LuRefreshCw } from "react-icons/lu";
import api from "../../../libs/api";
import toast from "react-hot-toast";
import FavoriteAnalytics from "./FavoriteAnalytics";
import { Link } from "react-router-dom"; 

const FavoriteManagement = () => {
  const [favorites, setFavorites] = useState([]); 
  const [loading, setLoading] = useState(true);
  
  const [search, setSearch] = useState("");
  
  
  const [dateRange, setDateRange] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 10; // 10 mục mỗi trang

  // 1. Hàm tải danh sách yêu thích từ API (thêm t=Date.now() để tránh cache)
  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/favorites/all?t=${Date.now()}`); // Gọi API admin
      setFavorites(res.data || []);
      setCurrentPage(1); // Reset về trang 1
    } catch (error) {
      console.error("Lỗi khi tải danh sách yêu thích:", error);
      toast.error("Không thể tải danh sách!");
    } finally {
      setLoading(false);
    }
  };

  // 2. Tải dữ liệu khi component mount (và khi dateRange thay đổi)
  useEffect(() => {
    fetchFavorites();
  }, []); 

  // 3. Logic lọc (thêm bộ lọc ngày)
  const filteredFavorites = favorites.filter((fav) => {
    // Lọc tìm kiếm
    const searchMatch =
      fav.Username?.toLowerCase().includes(search.toLowerCase()) ||
      fav.ContentTitle?.toLowerCase().includes(search.toLowerCase());

    // Lọc ngày
    const favDate = new Date(fav.CreatedAt);
    const today = new Date();
    let dateMatch = false;

    switch (dateRange) {
      case "today":
        dateMatch = favDate.toDateString() === today.toDateString();
        break;
      case "this_week":
        const firstDayOfWeek = new Date(today.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1))); // Giả sử tuần bắt đầu T2
        firstDayOfWeek.setHours(0, 0, 0, 0);
        dateMatch = favDate >= firstDayOfWeek;
        break;
      case "this_month":
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        dateMatch = favDate >= firstDayOfMonth;
        break;
      default: 
        dateMatch = true;
    }

    return searchMatch && dateMatch;
  });

  // 4. THÊM MỚI: Logic phân trang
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
    <div className="mt-4">
      {/* Biểu đồ */}
      <FavoriteAnalytics />

      <div className="table-responsive scrollbar">
        {/* Thanh tìm kiếm + Bộ lọc */}
        <div className="d-flex justify-content-between align-items-center mb-3 px-2 flex-wrap gap-2">
          {/* Search Input */}
          <div
            className="position-relative search-wrapper"
            style={{ minWidth: 280, flex: 1 }}
          >
            <LuSearch className="position-absolute top-50 translate-middle-y ms-3 text-gray-400" />
            <input
              type="text"
              className="form-control ps-5 py-2 rounded-pill"
              placeholder="Tìm theo user hoặc bài viết..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Bộ lọc và Nút tải lại */}
          <div className="d-flex gap-2">
            <select
              className="form-select"
              style={{ width: "160px" }}
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              disabled={loading}
            >
              <option value="all">Mọi lúc</option>
              <option value="today">Hôm nay</option>
              <option value="this_week">Tuần này</option>
              <option value="this_month">Tháng này</option>
            </select>
            <button
              className="btn btn-outline-secondary d-flex align-items-center"
              onClick={fetchFavorites}
              disabled={loading}
              title="Tải lại danh sách"
            >
              <LuRefreshCw size={18} />
            </button>
          </div>
        </div>

        {/* Bảng danh sách */}
        <table className="table table-hover align-middle">
          <thead className="table-light">
            <tr>
              <th>User</th>
              <th>Bài viết đã thích</th>
              <th>Ngày thích</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan="3" className="text-center py-3">
                  Đang tải...
                </td>
              </tr>
            )}

            {!loading && filteredFavorites.length === 0 && (
              <tr>
                <td colSpan="3" className="text-center text-muted py-3">
                  {search ? `Không tìm thấy kết quả cho "${search}"` : "Không có dữ liệu yêu thích."}
                </td>
              </tr>
            )}

            {!loading &&
              currentPosts.map((fav) => (
                <tr key={fav.FavoriteID}>
                  <td className="align-middle">
                    <div className="d-flex align-items-center">
                      <img
                        src={
                          fav.Avatar ||
                          "/assets/images/testimonials/default.jpg"
                        }
                        alt={fav.Username}
                        className="rounded-circle"
                        style={{
                          width: 40,
                          height: 40,
                          marginRight: 10,
                          objectFit: "cover",
                        }}
                      />
                      <div>
                        <strong>{fav.Username}</strong>
                        <br />
                        <small className="text-muted">ID: {fav.UserID}</small>
                      </div>
                    </div>
                  </td>
                  <td className="align-middle" style={{ maxWidth: "300px" }}>
                    {/* THÊM: Link tới bài viết */}
                    <Link to={`/blog/${fav.ContentID}`} target="_blank" rel="noopener noreferrer">
                        {fav.ContentTitle}
                    </Link>
                    <br />
                    <small className="text-muted">
                      ContentID: {fav.ContentID}
                    </small>
                  </td>
                  <td className="align-middle">
                    {new Date(fav.CreatedAt).toLocaleString("vi-VN")}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>

        {/* THÊM MỚI: Thanh phân trang */}
        {!loading && filteredFavorites.length > 0 && (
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
              {/* Tạo các nút số trang */}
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
    </div>
  );
};

export default FavoriteManagement;