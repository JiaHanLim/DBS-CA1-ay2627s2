const reviewModel = require("../models/reviewModel");

// Create a new review
const createReview = async (req, res) => {
  try {
    const { productId, rating, reviewText } = req.body;

    // Use the authenticated member's ID from the JWT
    const memberId = req.user.id;

    const reviewId = await reviewModel.createReview(
      memberId,
      productId,
      rating,
      reviewText
    );

    res.status(201).json({
      success: true,
      message: "Review created successfully.",
      reviewId,
    });
  } catch (err) {
    console.error(err);

    if (err.code === "P0001") {
      return res.status(400).json({
        success: false,
        message: err.message,
      });
    }

    if (err.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "You have already reviewed this product.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error while creating review.",
    });
  }
};

// Retrieve reviews written by the logged-in member
const getReviews = async (req, res) => {
  try {
    const memberId = req.user.id;

    const reviews = await reviewModel.getReviews(memberId);

    res.json({
      success: true,
      reviews,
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
      message: "Server error while retrieving reviews.",
    });
  }
};

// Update an existing review
const updateReview = async (req, res) => {
  try {
    const reviewId = req.params.id;
    const memberId = req.user.id;
    const { rating, reviewText } = req.body;

    const updatedReviewId = await reviewModel.updateReview(
      reviewId,
      memberId,
      rating,
      reviewText
    );

    res.json({
      success: true,
      message: "Review updated successfully.",
      reviewId: updatedReviewId,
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
      message: "Server error while updating review.",
    });
  }
};

// Delete an existing review
const deleteReview = async (req, res) => {
  try {
    const reviewId = req.params.id;
    const memberId = req.user.id;

    const deletedReviewId = await reviewModel.deleteReview(
      reviewId,
      memberId
    );

    res.json({
      success: true,
      message: "Review deleted successfully.",
      reviewId: deletedReviewId,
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
      message: "Server error while deleting review.",
    });
  }
};

module.exports = {
  createReview,
  getReviews,
  updateReview,
  deleteReview,
};
