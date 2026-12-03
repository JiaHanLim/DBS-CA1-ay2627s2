
const commentModel = require("../models/commentModel");

// Create a comment or reply
const createComment = async (req, res) => {
  try {
    const { reviewId, commentText, parentCommentId } = req.body;
    const memberId = req.user.id;

    const commentId = await commentModel.createComment(
      reviewId,
      memberId,
      commentText,
      parentCommentId ?? null
    );

    res.status(201).json({
      success: true,
      message: "Comment created successfully.",
      commentId,
    });
  } catch (err) {
    console.error(err);

    if (err.code === "P0001") {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while creating comment.",
    });
  }
};

// Retrieve comments for a review
const getComments = async (req, res) => {
  try {
    const reviewId = req.params.reviewId;

    const comments = await commentModel.getComments(reviewId);

    res.json({
      success: true,
      comments,
    });
  } catch (err) {
    console.error(err);

    if (err.code === "P0001") {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while retrieving comments.",
    });
  }
};

// Delete a comment
const deleteComment = async (req, res) => {
  try {
    const commentId = req.params.id;
    const memberId = req.user.id;

    const deletedCommentId = await commentModel.deleteComment(
      commentId,
      memberId
    );

    res.json({
      success: true,
      message: "Comment deleted successfully.",
      commentId: deletedCommentId,
    });
  } catch (err) {
    console.error(err);

    if (err.code === "P0001") {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while deleting comment.",
    });
  }
};

module.exports = {
  createComment,
  getComments,
  deleteComment,
};
