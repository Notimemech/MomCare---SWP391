const CommentModel = require("../models/commentModel");
const UserModel = require("../models/userModel");
const RoleModel = require("../models/roleModel");

// [GET] /api/comments/:contentId/comments
module.exports.index = async (req, res) => {
  try {
    const contentId = parseInt(req.params.contentId, 10);
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;

    const comments = await CommentModel.getCommentsByContentId(
      contentId,
      page,
      limit
    );

    return res.json({
      code: 200,
      message: "Thành công!",
      data: comments,
    });
  } catch (error) {
    console.error("Lỗi khi lấy bình luận:", error);
    return res.status(500).json({
      code: 500,
      message: "Thất bại!",
      error: error.message,
    });
  }
};

// [POST] /api/comments/:contentId/comments
module.exports.create = async (req, res) => {
  try {
    const contentId = parseInt(req.params.contentId, 10);
    // ---------------- SỬA LỖI ----------------
    const userId = req.user.UserID; // Sửa từ req.user.id
    // -----------------------------------------
    
    const { content, parentId = null, image = null } = req.body;

    if (!userId || (!content && !image)) {
      return res.status(400).json({
        code: 400,
        message: "Thiếu thông tin userId hoặc nội dung bình luận.",
      });
    }

    await CommentModel.addComment(contentId, userId, content, parentId, image);

    return res.json({
      code: 200,
      message: "Bình luận đã được thêm thành công!",
    });
  } catch (error) {
    console.error("Lỗi khi thêm bình luận:", error);
    return res.status(500).json({
      code: 500,
      message: "Thất bại!",
      error: error.message,
    });
  }
};

// [POST] /api/comments/:contentId/comments/:commentId/report
module.exports.report = async (req, res) => {
  try {
    const commentId = parseInt(req.params.commentId, 10);
    const { reason } = req.body;
    // ---------------- SỬA LỖI ----------------
    const userId = req.user.UserID; // Sửa từ req.user.id
    // -----------------------------------------

    if (!commentId || !userId) {
      return res.status(400).json({
        code: 400,
        message: "Thiếu commentId hoặc userId.",
      });
    }

    await CommentModel.reportComment(commentId, userId, reason || null);

    return res.json({
      code: 200,
      message: "Báo cáo bình luận thành công!",
    });
  } catch (error) {
    console.error("Lỗi khi báo cáo bình luận:", error);
    return res.status(500).json({
      code: 500,
      message: "Thất bại!",
      error: error.message,
    });
  }
};

// [GET] /api/comments/reports (chỉ dành cho admin)
module.exports.getReports = async (req, res) => {
  try {
    const reports = await CommentModel.getCommentReports();
    return res.json({
      code: 200,
      message: "Thành công!",
      data: reports,
    });
  } catch (error) {
    console.error("Lỗi khi lấy danh sách report:", error);
    return res.status(500).json({
      code: 500,
      message: "Thất bại!",
      error: error.message,
    });
  }
};

// [PATCH] /api/comments/reports/:reportId
module.exports.updateReportStatus = async (req, res) => {
  try {
    const reportId = parseInt(req.params.reportId, 10);
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        code: 400,
        message: "Thiếu trạng thái xử lý.",
      });
    }

    await CommentModel.updateReportStatus(reportId, status);

    return res.json({
      code: 200,
      message: "Cập nhật trạng thái report thành công!",
    });
  } catch (error) {
    console.error("Lỗi khi cập nhật report:", error);
    return res.status(500).json({
      code: 500,
      message: "Thất bại!",
      error: error.message,
    });
  }
};

// [PATCH] /api/comments/:contentId/comments/:commentId
module.exports.update = async (req, res) => {
  try {
    const commentId = parseInt(req.params.commentId, 10);
    // ---------------- SỬA LỖI ----------------
    const requestingUserId = req.user.UserID; // Sửa từ req.user.id
    // -----------------------------------------
    const { content, image = null } = req.body; // Lấy nội dung và ảnh mới

    if (!content && !image) {
      return res.status(400).json({
        code: 400,
        message: "Nội dung hoặc hình ảnh không được để trống.",
      });
    }

    // 1. Kiểm tra quyền
    const comment = await CommentModel.getCommentById(commentId);
    if (!comment) {
      return res
        .status(404)
        .json({ code: 404, message: "Không tìm thấy bình luận!" });
    }

    const requestingUser = await UserModel.getUserById(requestingUserId);
    if (!requestingUser) {
      return res
        .status(401)
        .json({ code: 401, message: "Người dùng không hợp lệ!" });
    }
    const userRole = await RoleModel.getRoleById(requestingUser.RoleID);
    const userRoleName = userRole ? userRole.RoleName : null;

    // Chỉ chủ sở hữu hoặc Admin mới có quyền sửa
    if (
      comment.UserID !== requestingUserId &&
      userRoleName !== "Admin"
    ) {
      return res.status(403).json({
        code: 403,
        message: "Bạn không có quyền chỉnh sửa bình luận này!",
      });
    }

    // 2. Cập nhật
    await CommentModel.updateComment(commentId, content, image);

    return res.json({
      code: 200,
      message: "Cập nhật bình luận thành công!",
    });
  } catch (error) {
    console.error("Lỗi khi cập nhật bình luận:", error);
    return res.status(500).json({
      code: 500,
      message: "Thất bại!",
      error: error.message,
    });
  }
};


// [DELETE] /api/comments/:contentId/comments/:commentId
module.exports.deleteComment = async (req, res) => {
  try {
    const commentId = parseInt(req.params.commentId, 10);
    // ---------------- SỬA LỖI ----------------
    const requestingUserId = req.user.UserID; // Sửa từ req.user.id
    // -----------------------------------------

    const comment = await CommentModel.getCommentById(commentId);
    if (!comment) {
      return res
        .status(404)
        .json({ code: 404, message: "Không tìm thấy bình luận!" });
    }

    const requestingUser = await UserModel.getUserById(requestingUserId);
    if (!requestingUser) {
      return res
        .status(401)
        .json({ code: 401, message: "Người dùng không hợp lệ!" }); // <-- Đây chính là lỗi trong hình
    }
    const userRole = await RoleModel.getRoleById(requestingUser.RoleID);
    const userRoleName = userRole ? userRole.RoleName : null;

    if (
      comment.UserID !== requestingUserId &&
      userRoleName !== "Admin"
    ) {
      return res.status(403).json({
        code: 403,
        message: "Bạn không có quyền xóa bình luận này!",
      });
    }
    
    await CommentModel.softDeleteComment(commentId);

    return res.json({
      code: 200,
      message: "Xoá bình luận thành công!",
    });
  } catch (error) {
    console.error("Lỗi khi xoá bình luận:", error);
    return res.status(500).json({
      code: 500,
      message: "Thất bại!",
      error: error.message,
    });
  }
};