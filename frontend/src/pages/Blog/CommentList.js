import React, { useState } from "react";
import { useAuth } from "../../hooks/useAuth";

export const CommentList = ({ comments, postId, reloadComments }) => {
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [expandedComments, setExpandedComments] = useState([]);
  const [reportingComment, setReportingComment] = useState(null);
  const [reportReason, setReportReason] = useState("");
  const { infoUser } = useAuth();

  const handleReplySubmit = async (parentId) => {
    if (!replyText.trim()) return;

    await fetch(`http://localhost:5000/api/blog/${postId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: infoUser.UserID,
        content: replyText,
        parentId,
      }),
    });

    setReplyText("");
    setReplyingTo(null);
    reloadComments();
  };

  const toggleExpand = (commentId) => {
    setExpandedComments((prev) =>
      prev.includes(commentId)
        ? prev.filter((id) => id !== commentId)
        : [...prev, commentId]
    );
  };

  const handleReportSubmit = async (commentId) => {
    if (!reportReason.trim()) return alert("Vui lòng nhập lý do báo cáo!");

    await fetch(
      `http://localhost:5000/api/blog/${postId}/comments/${commentId}/report`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: infoUser.UserID,
          reason: reportReason,
        }),
      }
    );

    alert("Đã gửi báo cáo thành công. Cảm ơn bạn!");
    setReportReason("");
    setReportingComment(null);
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm("Bạn có chắc muốn xóa bình luận này không?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/comments/${postId}/comments/${commentId}`,
        {
          method: "DELETE",
          credentials: "include", // Cần thiết để gửi cookie xác thực
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Xóa thất bại");
      }

      alert("Xóa bình luận thành công!");
      reloadComments(); // Tải lại danh sách bình luận
    } catch (error) {
      console.error("Lỗi khi xóa bình luận:", error);
      alert(`Lỗi: ${error.message}`);
    }
  };

  return (
    <ol className="comment-list">
      {comments.map((c) => {
        const isExpanded = expandedComments.includes(c.CommentID);
        const hasReplies = c.replies && c.replies.length > 0;
        
        // ⭐ SỬA ĐỔI: Logic kiểm tra quyền xóa
        // Người dùng có thể xóa nếu họ là Admin HOẶC họ là chủ sở hữu bình luận
        const canDelete =
          infoUser && (infoUser.RoleName === "Admin" || infoUser.UserID === c.UserID);

        return (
          <li key={c.CommentID} className="comment">
            <div className="comment-body">
              <div className="comment-author vcard">
                <img
                  className="avatar photo"
                  src={c.Avatar || "/assets/images/testimonials/default.jpg"}
                  alt={c.Username}
                />
                <cite className="fn">{c.Username}</cite>
              </div>

              <p>{c.Content}</p>

              <div className="d-flex gap-2 flex-wrap">
                <button
                  className="btn btn-link p-0 text-primary"
                  onClick={() =>
                    setReplyingTo(
                      replyingTo === c.CommentID ? null : c.CommentID
                    )
                  }
                >
                  {replyingTo === c.CommentID ? "Hủy" : "Trả lời"}
                </button>

                {hasReplies && (
                  <button
                    className="btn btn-link p-0 text-secondary"
                    onClick={() => toggleExpand(c.CommentID)}
                  >
                    {isExpanded
                      ? `Ẩn ${c.replies.length} phản hồi`
                      : `Hiện ${c.replies.length} phản hồi`}
                  </button>
                )}

                <button
                  className="btn btn-link p-0 text-danger"
                  onClick={() =>
                    setReportingComment(
                      reportingComment === c.CommentID ? null : c.CommentID
                    )
                  }
                >
                  {reportingComment === c.CommentID ? "Hủy báo cáo" : "Báo cáo"}
                </button>

                {/* ⭐ SỬA ĐỔI: Sử dụng biến `canDelete` để hiển thị nút xóa */}
                {canDelete && (
                  <button
                    className="btn btn-link p-0 text-danger"
                    style={{ marginLeft: "auto" }} // Đẩy nút sang phải
                    onClick={() => handleDelete(c.CommentID)}
                  >
                    Xóa
                  </button>
                )}
              </div>

              {/* Form trả lời */}
              {replyingTo === c.CommentID && (
                <div className="reply-form mt-2">
                  <textarea
                    className="form-control mb-2"
                    rows="2"
                    placeholder="Nhập phản hồi của bạn..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                  />
                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => handleReplySubmit(c.CommentID)}
                  >
                    Gửi phản hồi
                  </button>
                </div>
              )}

              {/* Form báo cáo */}
              {reportingComment === c.CommentID && (
                <div className="report-form mt-3 border rounded p-2 bg-light">
                  <textarea
                    className="form-control mb-2"
                    rows="2"
                    placeholder="Nhập lý do báo cáo..."
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                  />
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleReportSubmit(c.CommentID)}
                  >
                    Gửi báo cáo
                  </button>
                </div>
              )}
            </div>

            {/* Hiển thị reply đệ quy */}
            {hasReplies && isExpanded && (
              <ul className="children ms-5 border-start ps-3 mt-2">
                <CommentList
                  comments={c.replies}
                  postId={postId}
                  reloadComments={reloadComments}
                />
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );
};