// src/pages/Blog/CommentList.js
import React, { useState, useCallback } from "react";
import { useAuth } from "../../hooks/useAuth";

// THÊM MỚI: Import
import EmojiPicker from 'emoji-picker-react';
import { RiEmotionHappyLine, RiAttachmentLine, RiSaveLine } from "react-icons/ri";
import toast from 'react-hot-toast';

export const CommentList = ({ comments, postId, reloadComments }) => {
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [expandedComments, setExpandedComments] = useState([]);
  const [reportingComment, setReportingComment] = useState(null);
  const [reportReason, setReportReason] = useState("");
  const { infoUser } = useAuth();

  // SỬA: Dùng state để lưu ID comment đang mở EmojiPicker
  const [showEmojiCommentId, setShowEmojiCommentId] = useState(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  // --- THÊM STATE MỚI CHO VIỆC CHỈNH SỬA ---
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editFile, setEditFile] = useState(null);
  const [editPreview, setEditPreview] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  // --- KẾT THÚC THÊM STATE MỚI ---

  const memoizedReloadComments = useCallback(() => {
    reloadComments();
  }, [reloadComments]);

  const handleUploadImage = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handleReplySubmit = async (parentId) => {
    if (!replyText.trim() && !file) return;

    setIsUploading(true);
    let imageUrl = null;

    if (file) {
      try {
        const uploadData = new FormData();
        uploadData.append("file", file);

        const res = await fetch(`${process.env.REACT_APP_API_URL}/upload`, {
          method: "POST",
          body: uploadData,
        });

        const data = await res.json();
        if (data.location) {
          imageUrl = data.location;
        } else {
          throw new Error("Upload thất bại, không nhận được location.");
        }
      } catch (uploadError) {
        console.error("Lỗi upload ảnh:", uploadError);
        toast.error("Lỗi khi tải ảnh lên!");
        setIsUploading(false);
        return;
      }
    }

    try {
      await fetch(`http://localhost:5000/api/comments/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          content: replyText.trim() || null,
          parentId,
          image: imageUrl,
        }),
      });

      setReplyText("");
      setFile(null);
      setPreview(null);
      setShowEmojiCommentId(null); // SỬA: Đổi tên state
      setReplyingTo(null);
      memoizedReloadComments();
    } catch (commentError) {
      console.error("Lỗi gửi reply:", commentError);
      toast.error("Lỗi khi gửi phản hồi.");
    } finally {
      setIsUploading(false);
    }
  };

  const toggleExpand = useCallback((commentId) => {
    setExpandedComments((prev) =>
      prev.includes(commentId)
        ? prev.filter((id) => id !== commentId)
        : [...prev, commentId]
    );
  }, []);

  const handleReportSubmit = useCallback(async (commentId) => {
    if (!reportReason.trim()) return alert("Vui lòng nhập lý do báo cáo!");

    await fetch(
      `http://localhost:5000/api/comments/${postId}/comments/${commentId}/report`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          reason: reportReason,
        }),
      }
    );

    alert("Đã gửi báo cáo thành công. Cảm ơn bạn!");
    setReportReason("");
    setReportingComment(null);
  }, [postId, reportReason]);

  const handleDelete = useCallback(async (commentId) => {
    if (!window.confirm("Bạn có chắc muốn xóa bình luận này không?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/comments/${postId}/comments/${commentId}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Xóa thất bại");
      }

      alert("Xóa bình luận thành công!");
      memoizedReloadComments();
    } catch (error) {
      console.error("Lỗi khi xóa bình luận:", error);
      alert(`Lỗi: ${error.message}`);
    }
  }, [postId, memoizedReloadComments]);

  // Hàm helper để reset form reply khi bấm "Hủy"
  const cancelReply = () => {
    setReplyingTo(null);
    setReplyText("");
    setFile(null);
    setPreview(null);
    setShowEmojiCommentId(null); // SỬA: Đổi tên state
  };


  // --- THÊM CÁC HÀM MỚI CHO VIỆC CHỈNH SỬA ---

  // 1. Bắt đầu chỉnh sửa
  const handleStartEdit = (comment) => {
    setEditingCommentId(comment.CommentID);
    setEditText(comment.Content || "");
    setEditPreview(comment.Image || null); // Hiển thị ảnh hiện tại
    setEditFile(null); // Reset file mới
    
    // Đóng tất cả các form khác
    setReplyingTo(null);
    setReportingComment(null);
  };

  // 2. Hủy chỉnh sửa
  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditText("");
    setEditFile(null);
    setEditPreview(null);
  };

  // 3. Xử lý upload ảnh *khi chỉnh sửa*
  const handleEditUploadImage = (e) => {
    const selectedFile = e.target.files[0];
    setEditFile(selectedFile);
    setEditPreview(URL.createObjectURL(selectedFile));
  };

  // 4. Xử lý submit chỉnh sửa
  const handleEditSubmit = async (commentId) => {
    if (!editText.trim() && !editPreview) { // editPreview là ảnh (có thể là ảnh cũ hoặc ảnh mới)
      toast.error("Bình luận không thể trống!");
      return;
    }

    setIsUpdating(true);
    let imageUrl = editPreview; // Mặc định là ảnh đang hiển thị (ảnh cũ hoặc preview ảnh mới)

    // Nếu người dùng chọn file mới (editFile) -> upload file đó
    if (editFile) {
      try {
        const uploadData = new FormData();
        uploadData.append("file", editFile);

        const res = await fetch(`${process.env.REACT_APP_API_URL}/upload`, {
          method: "POST",
          body: uploadData,
        });

        const data = await res.json();
        if (data.location) {
          imageUrl = data.location;
        } else {
          throw new Error("Upload thất bại, không nhận được location.");
        }
      } catch (uploadError) {
        console.error("Lỗi upload ảnh:", uploadError);
        toast.error("Lỗi khi tải ảnh lên!");
        setIsUpdating(false);
        return;
      }
    }
    
    // Nếu không có editFile, imageUrl sẽ là editPreview (ảnh cũ hoặc null nếu đã bị xóa)

    try {
      await fetch(`http://localhost:5000/api/comments/${postId}/comments/${commentId}`, {
        method: "PATCH", // <-- DÙNG METHOD PATCH
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          content: editText.trim() || null,
          image: imageUrl, // Gửi URL ảnh (mới hoặc cũ)
        }),
      });

      toast.success("Cập nhật bình luận thành công!");
      handleCancelEdit(); // Đóng form edit
      memoizedReloadComments(); // Tải lại danh sách
    } catch (commentError) {
      console.error("Lỗi cập nhật reply:", commentError);
      toast.error("Lỗi khi cập nhật bình luận.");
    } finally {
      setIsUpdating(false);
    }
  };

  // --- KẾT THÚC THÊM HÀM MỚI ---


  return (
    <ol className="comment-list">
      {comments.map((c) => {
        const isExpanded = expandedComments.includes(c.CommentID);
        const hasReplies = c.replies && c.replies.length > 0;
        const canDelete =
          infoUser &&
          (infoUser.RoleName === "Admin" || infoUser?.UserID === c.UserID);

        // --- THÊM BIẾN MỚI ---
        const isEditing = editingCommentId === c.CommentID;

        return (
          <li key={c.CommentID} className="comment">

            {/* --- SỬA ĐỔI: HIỂN THỊ FORM EDIT HOẶC NỘI DUNG COMMENT --- */}
            {isEditing ? (
              // --- FORM CHỈNH SỬA (Copy từ form Reply và điều chỉnh) ---
              <div
                className="reply-form mt-3"
                style={{ position: 'relative' }}
                onClick={() => showEmojiCommentId === c.CommentID && setShowEmojiCommentId(null)}
              >
                {/* Preview ảnh edit */}
                {editPreview && (
                  <div style={{ position: 'relative', marginBottom: '10px', width: '120px' }}>
                    <img
                      src={editPreview}
                      alt="preview"
                      style={{ width: '100%', height: 'auto', borderRadius: '8px', border: '1px solid #ddd' }}
                    />
                    <button
                      type="button"
                      onClick={() => { setEditPreview(null); setEditFile(null); }} // Xóa ảnh
                      style={{
                        position: 'absolute', top: '-5px', right: '-5px',
                        background: 'white', border: '1px solid #aaa',
                        borderRadius: '50%', width: '20px', height: '20px',
                        lineHeight: '16px', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold'
                      }}
                    >
                      X
                    </button>
                  </div>
                )}

                <div
                  className="form-control"
                  style={{ height: 'auto', padding: '10px 15px', marginBottom: '10px', backgroundColor: '#fff' }}
                >
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="Nhập nội dung chỉnh sửa..."
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    style={{ textTransform: "none", border: 'none', outline: 'none', boxShadow: 'none', width: '100%', resize: 'vertical', padding: 0 }}
                  />
                  <div className="d-flex justify-content-end gap-3" style={{ marginTop: '5px' }}>
                    <button
                      type="button"
                      title="Đính kèm ảnh"
                      className="btn btn-link p-0"
                      onClick={() => document.getElementById(`edit-file-input-${c.CommentID}`).click()}
                    >
                      <RiAttachmentLine size={20} color="#565acf" style={{ backgroundColor: "white" }} />
                    </button>
                    <input
                      type="file"
                      id={`edit-file-input-${c.CommentID}`}
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleEditUploadImage} // Dùng hàm upload cho edit
                    />
                    <button
                      type="button"
                      title="Chọn Emoji"
                      className="btn btn-link p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowEmojiCommentId(showEmojiCommentId === c.CommentID ? null : c.CommentID);
                      }}
                    >
                      <RiEmotionHappyLine size={20} color="#565acf" style={{ backgroundColor: "white" }} />
                    </button>
                  </div>
                </div>

                {/* Nút Lưu và Hủy */}
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-sm btn-primary d-flex align-items-center gap-1"
                    onClick={() => handleEditSubmit(c.CommentID)}
                    disabled={isUpdating}
                  >
                    <RiSaveLine size={16} />
                    {isUpdating ? "Đang lưu..." : "Lưu"}
                  </button>
                  <button
                    className="btn btn-sm btn-secondary"
                    onClick={handleCancelEdit}
                    disabled={isUpdating}
                  >
                    Hủy
                  </button>
                </div>

                {/* Khung EmojiPicker */}
                {showEmojiCommentId === c.CommentID && (
                  <div
                    style={{ position: 'absolute', bottom: '60px', right: '0px', zIndex: 10 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <EmojiPicker
                      onEmojiClick={(emojiData) => setEditText((prev) => prev + emojiData.emoji)}
                    />
                  </div>
                )}
              </div>
              // --- KẾT THÚC FORM CHỈNH SỬA ---

            ) : (

              // --- NỘI DUNG COMMENT (Logic cũ) ---
              <div className="comment-body">
                <div className="comment-author vcard">
                  <img
                    className="avatar photo"
                    src={c.Avatar || "/assets/images/testimonials/default.jpg"}
                    alt={c.Username}
                  />
                  <cite className="fn">{c.Username}</cite>
                </div>

                {c.Content && <p>{c.Content}</p>}
                {c.Image && (
                  <div style={{ marginTop: '10px' }}>
                    <a href={c.Image} target="_blank" rel="noopener noreferrer">
                      <img
                        src={c.Image}
                        alt="Ảnh đính kèm"
                        style={{ maxWidth: '300px', maxHeight: '300px', borderRadius: '8px', border: '1px solid #eee' }}
                      />
                    </a>
                  </div>
                )}

                <div className="d-flex gap-2 flex-wrap mt-2">
                  {infoUser && (
                    <button
                      className="btn btn-link p-0 text-primary"
                      onClick={() =>
                        replyingTo === c.CommentID
                          ? cancelReply()
                          : setReplyingTo(c.CommentID)
                      }
                    >
                      {replyingTo === c.CommentID ? "Hủy" : "Trả lời"}
                    </button>
                  )}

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

                  {infoUser && (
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
                  )}

                  {/* --- SỬA ĐỔI: THÊM NÚT CHỈNH SỬA --- */}
                  <div className="ms-auto d-flex gap-2">
                    {canDelete && ( // Chỉ chủ sở hữu hoặc admin mới thấy nút sửa
                      <button
                        className="btn btn-link p-0 text-info"
                        onClick={() => handleStartEdit(c)} // Bấm để sửa
                      >
                        Chỉnh sửa
                      </button>
                    )}

                    {canDelete && (
                      <button
                        className="btn btn-link p-0 text-danger"
                        onClick={() => handleDelete(c.CommentID)}
                      >
                        Xóa
                      </button>
                    )}
                  </div>
                  {/* --- KẾT THÚC SỬA ĐỔI --- */}
                  
                </div>

                {/* Form trả lời */}
                {replyingTo === c.CommentID && (
                  <div
                    className="reply-form mt-3"
                    style={{ position: 'relative' }}
                    onClick={() => showEmojiCommentId === c.CommentID && setShowEmojiCommentId(null)}
                  >

                    {/* Preview ảnh reply */}
                    {preview && (
                      <div style={{ position: 'relative', marginBottom: '10px', width: '120px' }}>
                        <img
                          src={preview}
                          alt="preview"
                          style={{ width: '100%', height: 'auto', borderRadius: '8px', border: '1px solid #ddd' }}
                        />
                        <button
                          type="button"
                          onClick={() => { setPreview(null); setFile(null); }}
                          style={{
                            position: 'absolute', top: '-5px', right: '-5px',
                            background: 'white', border: '1px solid #aaa',
                            borderRadius: '50%', width: '20px', height: '20px',
                            lineHeight: '16px', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold'
                          }}
                        >
                          X
                        </button>
                      </div>
                    )}

                    {/* SỬA: Div wrapper cho textarea và icons */}
                    <div
                      className="form-control"
                      style={{
                        height: 'auto',
                        padding: '10px 15px',
                        marginBottom: '10px',
                        backgroundColor: '#fff'
                      }}
                    >
                      <textarea
                        className="form-control" // Dùng class nhưng style đè lên
                        rows="3"
                        placeholder="Nhập phản hồi của bạn..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        style={{
                          textTransform: "none",
                          border: 'none',
                          outline: 'none',
                          boxShadow: 'none',
                          width: '100%',
                          resize: 'vertical',
                          padding: 0
                        }}
                      />

                      {/* Nút Emoji và File đính kèm */}
                      <div className="d-flex justify-content-end gap-3" style={{ marginTop: '5px' }}>
                        <button
                          type="button"
                          title="Đính kèm ảnh"
                          className="btn btn-link p-0"
                          onClick={() => document.getElementById(`reply-file-input-${c.CommentID}`).click()}
                        >
                          <RiAttachmentLine size={20} color="#565acf" style={{ backgroundColor: "white" }} />
                        </button>
                        <input
                          type="file"
                          id={`reply-file-input-${c.CommentID}`}
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={handleUploadImage}
                        />
                        <button
                          type="button"
                          title="Chọn Emoji"
                          className="btn btn-link p-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowEmojiCommentId(showEmojiCommentId === c.CommentID ? null : c.CommentID);
                          }}
                        >
                          <RiEmotionHappyLine size={20} color="#565acf" style={{ backgroundColor: "white" }} />
                        </button>
                      </div>
                    </div>

                    {/* Nút gửi (Bên ngoài wrapper) */}
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => handleReplySubmit(c.CommentID)}
                      disabled={isUploading}
                    >
                      {isUploading ? "Đang gửi..." : "Gửi phản hồi"}
                    </button>

                  </div>
                )}

                {/* Khung EmojiPicker */}
                {showEmojiCommentId === c.CommentID && (
                  <div
                    style={{ position: 'absolute', bottom: '60px', right: '0px', zIndex: 10 }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <EmojiPicker
                      onEmojiClick={(emojiData) => setReplyText((prev) => prev + emojiData.emoji)}
                    />
                  </div>
                )}
                {/* KẾT THÚC SỬA ĐỔI */}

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
              // --- KẾT THÚC NỘI DUNG COMMENT ---
            )}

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