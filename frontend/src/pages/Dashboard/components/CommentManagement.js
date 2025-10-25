import React, { useEffect, useState } from "react";
import { LuCheck, LuX } from "react-icons/lu";
import api from "../../../libs/api"; // Giả định bạn dùng chung file api
import toast from "react-hot-toast";

const CommentManagement = () => {
  console.log("CommentManagement component Mounted!");
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("Đang xem xét");

  // 1. Tải danh sách báo cáo từ API
  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get("/comments/reports");
      setReports(res.data?.data || []);
    } catch (error) {
      console.error("Lỗi khi tải báo cáo:", error);
      toast.error("Không thể tải danh sách báo cáo!");
    } finally {
      setLoading(false);
    }
  };

  // 2. Tải dữ liệu khi component được gắn vào
  useEffect(() => {
    fetchReports();
  }, []);

  // 3. Xử lý khi Admin "Chấp nhận" báo cáo (Xóa bình luận vi phạm)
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

      // SỬA: Cập nhật trạng thái thành "Đã xử lý"
      await api.patch(`/comments/reports/${report.ReportID}`, {
        status: "Đã xử lý",
      });

      toast.success("Đã xóa bình luận và duyệt báo cáo!");
      fetchReports();
    } catch (error) {
      console.error("Lỗi khi duyệt báo cáo:", error);
      toast.error("Lỗi khi xóa bình luận!");
    }
  };

  // 4. Xử lý khi Admin "Từ chối" báo cáo
  const handleRejectReport = async (reportId) => {
    if (
      !window.confirm(
        "Bạn có chắc muốn TỪ CHỐI báo cáo này? Bình luận sẽ được giữ lại."
      )
    )
      return;

    try {
      // SỬA: Cập nhật trạng thái thành "Đã từ chối"
      await api.patch(`/comments/reports/${reportId}`, { status: "Đã từ chối" });
      toast.success("Đã từ chối báo cáo!");
      fetchReports();
    } catch (error) {
      console.error("Lỗi khi từ chối báo cáo:", error);
      toast.error("Lỗi khi cập nhật trạng thái!");
    }
  };

  // 5. Lọc danh sách báo cáo
  const filteredReports = reports.filter(
    (report) => filterStatus === "All" || report.Status === filterStatus
  );

  return (
    <div className="table-responsive scrollbar mt-4">
      {/* Thanh Filter (bộ lọc) */}
      <div className="d-flex justify-content-start mb-3 px-2">
        <div className="btn-group">
          <button
            className={`btn btn-sm ${
              filterStatus === "Đang xem xét"
                ? "btn-primary"
                : "btn-outline-secondary"
            }`}
            onClick={() => setFilterStatus("Đang xem xét")}
          >
            Đang xem xét
          </button>
          {/* SỬA: Cập nhật logic và text cho nút "Đã xử lý" */}
          <button
            className={`btn btn-sm ${
              filterStatus === "Đã xử lý"
                ? "btn-success"
                : "btn-outline-secondary"
            }`}
            onClick={() => setFilterStatus("Đã xử lý")}
          >
            Đã xử lý
          </button>
          {/* SỬA: Cập nhật logic và text cho nút "Đã từ chối" */}
          <button
            className={`btn btn-sm ${
              filterStatus === "Đã từ chối"
                ? "btn-danger"
                : "btn-outline-secondary"
            }`}
            onClick={() => setFilterStatus("Đã từ chối")}
          >
            Đã từ chối
          </button>
          <button
            className={`btn btn-sm ${
              filterStatus === "All" ? "btn-dark" : "btn-outline-secondary"
            }`}
            onClick={() => setFilterStatus("All")}
          >
            Tất cả
          </button>
        </div>
      </div>

      {/* Bảng danh sách báo cáo */}
      <table className="table table-hover align-middle">
        <thead className="table-light">
          <tr>
            <th>Người báo cáo</th>
            <th>Bình luận bị báo cáo</th>
            <th>Lý do</th>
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
                Không có báo cáo nào phù hợp.
              </td>
            </tr>
          )}

          {!loading &&
            filteredReports.map((report) => (
              <tr key={report.ReportID}>
                <td className="align-middle">
                  <strong>{report.Reporter}</strong>
                  <br />
                  <small className="text-muted">ID: {report.ReporterID}</small>
                </td>
                <td className="align-middle" style={{ maxWidth: "300px" }}>
                  <em className="text-muted">"{report.CommentContent}"</em>
                </td>
                <td className="align-middle">{report.Reason || "N/A"}</td>
                <td className="align-middle">
                  {/* SỬA: Cập nhật logic màu sắc cho badge */}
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
                    <>
                      <button
                        className="btn btn-sm btn-outline-success me-2"
                        title="Duyệt (Xóa bình luận)"
                        onClick={() => handleApproveReport(report)}
                      >
                        <LuCheck size={18} /> Duyệt & Xóa
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        title="Từ chối báo cáo"
                        onClick={() => handleRejectReport(report.ReportID)}
                      >
                        <LuX size={18} /> Từ chối
                      </button>
                    </>
                  ) : (
                    <span className="text-muted fst-italic">Đã xử lý</span>
                  )}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
};

export default CommentManagement;
