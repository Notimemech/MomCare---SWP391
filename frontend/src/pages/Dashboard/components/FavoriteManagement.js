import React, { useEffect, useState } from "react";
import { LuSearch } from "react-icons/lu";
import api from "../../../libs/api";
import toast from "react-hot-toast";
import FavoriteAnalytics from "./FavoriteAnalytics";
const FavoriteManagement = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // 1. Tải danh sách yêu thích từ API
  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const res = await api.get("/favorites/all"); // Gọi API admin
      setFavorites(res.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách yêu thích:", error);
      toast.error("Không thể tải danh sách!");
    } finally {
      setLoading(false);
    }
  };

  // 2. Tải dữ liệu khi component mount
  useEffect(() => {
    fetchFavorites();
  }, []);

  // 3. Lọc danh sách (filter)
  const filteredFavorites = favorites.filter(
    (fav) =>
      fav.Username?.toLowerCase().includes(search.toLowerCase()) ||
      fav.ContentTitle?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mt-4">
      <FavoriteAnalytics />
      <div className="table-responsive scrollbar">
        {/* Thanh tìm kiếm */}
        <div className="d-flex justify-content-between align-items-center mb-3 px-2">
          <div
            className="position-relative search-wrapper"
            style={{ width: 280 }}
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
                  Không có dữ liệu yêu thích.
                </td>
              </tr>
            )}

            {!loading &&
              filteredFavorites.map((fav) => (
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
                    {fav.ContentTitle}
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
      </div>
    </div>
  );
};

export default FavoriteManagement;