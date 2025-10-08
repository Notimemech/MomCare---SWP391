const CommentModel = require("../models/commentModel");

// [GET] /api/blog/:id/comments
module.exports.index = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    const comments = await CommentModel.getCommentsByContentId(id);
    return res.json({
      code: 200,
      message: "Thành công!",
      data: comments,
    });
  } catch (error) {
    return res.json({
      code: 400,
      message: "Thất bại!",
      error: error.message,
    });
  }
};

// [POST] /api/blog/:id/comments
module.exports.create = async (req, res) => {
  try {
    const contentId = parseInt(req.params.id, 10);
    const { userId, content } = req.body;

    await CommentModel.addComment(contentId, userId, content);

    return res.json({
      code: 200,
      message: "Thành công! Bình luận đã được thêm.",
    });
  } catch (error) {
    return res.json({
      code: 400,
      message: "Thất bại!",
      error: error.message,
    });
  }
};
