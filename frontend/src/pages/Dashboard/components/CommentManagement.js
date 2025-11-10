// src/pages/Admin/components/CommentManagement.js
import React, { useEffect, useState } from "react";
import {
  LuCheck,
  LuX,
  LuSearch,
  LuRefreshCw,
  LuGavel, // <-- Vẫn giữ icon
} from "react-icons/lu";
import api from "../../../libs/api";
import toast from "react-hot-toast";
import { BanUserModal } from "./BanUserModal"; 

const CommentManagement = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("Đang xem xét");

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 10;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null); 

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/comments/reports?t=${Date.now()}`);
      setReports(Array.isArray(res.data) ? res.data : res.data?.data || []);
      setCurrentPage(1);
    } catch (error) {
      console.error("❌ Lỗi khi tải báo cáo:", error);
      toast.error("Không thể tải danh sách báo cáo!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleApproveReport = async (report) => {
    if (
      !window.confirm(
        "Bạn có chắc muốn XÓA bình luận này? Hành động này sẽ duyệt báo cáo."
      )
    )
      return;

    try {
      await api.delete(
        `/comments/${report.ContentID}/comments/${report.CommentID}`
      );
      await api.patch(`/comments/reports/${report.ReportID}`, {
        status: "Đã xử lý",
      });
      toast.success("✅ Đã xóa bình luận và duyệt báo cáo!");
      fetchReports();
    } catch (error) {
      console.error("❌ Lỗi khi duyệt báo cáo:", error);
      toast.error("Lỗi khi xóa bình luận!");
    }
  };

  const handleRejectReport = async (reportId) => {
    if (
      !window.confirm(
        "Bạn có chắc muốn TỪ CHỐI báo cáo này? Bình luận sẽ được giữ lại."
      )
    )
      return;

    try {
      await api.patch(`/comments/reports/${reportId}`, { status: "Đã từ chối" });
      toast.success("🚫 Đã từ chối báo cáo!");
      fetchReports();
    } catch (error) {
      console.error("❌ Lỗi khi từ chối báo cáo:", error);
      toast.error("Lỗi khi cập nhật trạng thái!");
    }
  };

  const filteredReports = reports.filter(
    (report) =>
      (filterStatus === "All" || report.Status === filterStatus) &&
      (report.Reporter?.toLowerCase().includes(search.toLowerCase()) ||
        report.CommentContent?.toLowerCase().includes(search.toLowerCase()) ||
        report.CommenterUsername?.toLowerCase().includes(search.toLowerCase())) 
  );

  const totalPages = Math.ceil(filteredReports.length / postsPerPage);
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredReports.slice(indexOfFirstPost, indexOfLastPost);

  const handlePageChange = (page) => {
    if (page < 1) page = 1;
    if (page > totalPages && totalPages > 0) page = totalPages;
    if (page >= 1 && (page <= totalPages || totalPages === 0)) {
      setCurrentPage(page);
    }
  };

  const handleFilterChange = (status) => {
    setFilterStatus(status);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handleOpenBanModal = (userId, username) => {
    if (!userId || !username) {
      toast.error("Không tìm thấy thông tin người dùng này.");
      return;
    }
    setSelectedUser({ id: userId, username: username });
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedUser(null);
  };

  return (
    <div className="table-responsive scrollbar mt-4">
      {/* Thanh tìm kiếm + Bộ lọc */}
      <div className="d-flex justify-content-between align-items-center mb-3 px-2 flex-wrap gap-2">
        <div
          className="position-relative search-wrapper"
          style={{ minWidth: 280, flex: 1 }}
        >
          <LuSearch className="position-absolute top-50 translate-middle-y ms-3 text-gray-400" />
          <input
            type="text"
            className="form-control ps-5 py-2 rounded-pill"
            placeholder="Tìm theo người báo cáo, người bình luận, nội dung..."
            value={search}
            onChange={handleSearchChange}
          />
        </div>
        <div className="d-flex gap-2">
          <div className="btn-group">
            <button
              className={`btn btn-sm ${
                filterStatus === "Đang xem xét"
                  ? "btn-info"
                  : "btn-outline-secondary"
              }`}
              onClick={() => handleFilterChange("Đang xem xét")}
            >
              Đang xem xét
            </button>
            <button
              className={`btn btn-sm ${
                filterStatus === "Đã xử lý"
                  ? "btn-success"
                  : "btn-outline-secondary"
              }`}
              onClick={() => handleFilterChange("Đã xử lý")}
            >
              Đã xử lý
            </button>
            <button
              className={`btn btn-sm ${
                filterStatus === "Đã từ chối"
                  ? "btn-danger"
                  : "btn-outline-secondary"
              }`}
              onClick={() => handleFilterChange("Đã từ chối")}
            >
              Đã từ chối
            </button>
            <button
              className={`btn btn-sm ${
                filterStatus === "All" ? "btn-dark" : "btn-outline-secondary"
              }`}
              onClick={() => handleFilterChange("All")}
            >
              Tất cả
            </button>
          </div>
          <button
            className="btn btn-outline-secondary d-flex align-items-center"
            onClick={fetchReports}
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
            <th>Người báo cáo</th>
            <th className="text-center">Bình luận bị báo cáo</th>
            <th className="text-center">Lý do</th>
            <th>Trạng thái</th>
            <th className="text-end">Hành động</th>
          </tr>
        </thead>
        <tbody>
          {loading && (
            <tr>
              <td colSpan="5" className="text-center py-3">
                Đang tải...
              </td>
            </tr>
          )}

          {!loading && filteredReports.length === 0 && (
            <tr>
              <td colSpan="5" className="text-center text-muted py-3">
                {search
                  ? `Không tìm thấy kết quả cho "${search}"`
                  : "Không có báo cáo nào phù hợp."}
              </td>
            </tr>
          )}

          {!loading &&
            currentPosts.map((report) => (
              <tr key={report.ReportID}>
                <td className="align-middle">
                  <strong>{report.Reporter}</strong>
                  <br />
                  <small className="text-muted">ID: {report.ReporterID}</small>
                  
                  {/* --- SỬA LỖI: ĐÃ XÓA NÚT "XỬ LÝ" CỦA NGƯỜI BÁO CÁO --- */}
                  
                </td>
                <td
                  className="align-middle text-center"
                  style={{ maxWidth: "300px" }}
                >
                  {report.CommentImage && (
                    <img
                      src={report.CommentImage}
                      alt="Ảnh bình luận bị báo cáo" // Thêm alt
                      style={{
                        width: "100px",
                        height: "100px",
                        objectFit: "contain",
                      }}
                    />
                  )}

                  {report.CommentContent && (
                    <em className="text-muted">"{report.CommentContent}"</em>
                  )}

                  {/* --- GIỮ LẠI NÚT XỬ LÝ CHO NGƯỜD BÌNH LUẬN --- */}
                  {report.CommenterID && (
                    <div
                      className="mt-2"
                      style={{
                        borderTop: "1px dashed #ccc",
                        paddingTop: "8px",
                      }}
                    >
                      <small className="text-muted">
                        Bởi: <strong>{report.CommenterUsername}</strong> (ID:{" "}
                        {report.CommenterID})
                      </small>
                      <br />
                      <button
                        className="btn btn-outline-danger btn-sm mt-1 d-flex align-items-center gap-1 mx-auto"
                        title="Xử lý tài khoản người bình luận"
                        onClick={() =>
                          handleOpenBanModal(
                            report.CommenterID,
                            report.CommenterUsername
                          )
                        }
                      >
                        <LuGavel size={14} /> Xử lý
                      </button>
                    </div>
                  )}
                </td>
                <td className="align-middle">{report.Reason || "N/A"}</td>
                <td className="align-middle">
                  <span
                    className={`badge ${
                      report.Status === "Đang xem xét"
                        ? "bg-warning text-dark"
                        : report.Status === "Đã xử lý"
                        ? "bg-success"
                        : "bg-danger"
                    }`}
                  >
                    {report.Status}
                  </span>
                </td>
                <td className="text-end align-middle">
                  {report.Status === "Đang xem xét" ? (
                    <div className="d-flex gap-2 justify-content-end">
                      <button
                        className="btn d-flex align-items-center justify-content-center p-1"
                        style={{
                          width: "36px",
                          height: "36px",
                          border: "1px solid green",
                          backgroundColor: "white",
                          color: "green",
                        }}
                        title="Duyệt báo cáo (Xóa bình luận)"
                        onClick={() => handleApproveReport(report)}
                      >
                        <LuCheck size={18} color="green" />
                      </button>

                      <button
                        className="btn d-flex align-items-center justify-content-center p-1"
                        style={{
                          width: "36px",
                          height: "36px",
                          border: "1px solid red",
                          backgroundColor: "white",
                          color: "red",
                        }}
                        title="Từ chối báo cáo"
                        onClick={() => handleRejectReport(report.ReportID)}
                      >
                        <LuX size={18} color="red" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-muted fst-italic">Đã xử lý</span>
                  )}
                </td>
              </tr>
            ))}
        </tbody>
      </table>

      {/* Thanh phân trang */}
      {!loading && (
        <div className="pagination-bx text-center mt-4">
          <ul className="pagination justify-content-end">
            <li
              className={`page-item ${currentPage === 1 ? "disabled" : ""}`}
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
                currentPage === totalPages || totalPages === 0 ? "disabled" : ""
              }`}
              onClick={() => handlePageChange(currentPage + 1)}
            >
              <span className="page-link">»</span>
            </li>
          </ul>
        </div>
      )}

      {/* Render Modal */}
      <BanUserModal
        show={isModalOpen}
        onClose={handleModalClose}
        user={selectedUser}
        onSuccess={handleModalClose} 
      />
    </div>
  );
};

export default CommentManagement;