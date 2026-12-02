const { query } = require("../config/database");

// Create a review for a product
const createReview = async (memberId, productId, rating, reviewText) => {
  const result = await query(
    `SELECT public.create_review($1, $2, $3, $4) AS review_id`,
    [memberId, productId, rating, reviewText]
  );

  return result.rows[0].reviewId;
};

// Update an existing review
const updateReview = async (reviewId, memberId, rating, reviewText) => {
  const result = await query(
    `SELECT public.update_review($1, $2, $3, $4) AS review_id`,
    [reviewId, memberId, rating, reviewText]
  );

  return result.rows[0].reviewId;
};

// Delete an existing review
const deleteReview = async (reviewId, memberId) => {
  const result = await query(
    `SELECT public.delete_review($1, $2) AS review_id`,
    [reviewId, memberId]
  );

  return result.rows[0].reviewId;
};

// Retrieve all reviews written by a member
const getReviews = async (memberId) => {
  const result = await query(
    `SELECT * FROM public.get_reviews($1)`,
    [memberId]
  );

  return result.rows;
};

module.exports = {
  createReview,
  updateReview,
  deleteReview,
  getReviews,
};
