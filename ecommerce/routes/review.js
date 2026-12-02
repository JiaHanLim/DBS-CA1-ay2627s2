
const express = require("express");
const router = express.Router();

const reviewController = require("../controllers/reviewController");
const { verifyToken } = require("../middleware/auth");

// All review routes require authentication
router.use(verifyToken);

// Create a review
router.post("/create", reviewController.createReview);

// Retrieve reviews written by the logged-in member
router.get("/retrieve/all", reviewController.getReviews);

// Update an existing review
router.put("/update/:id", reviewController.updateReview);

// Delete an existing review
router.delete("/delete/:id", reviewController.deleteReview);

module.exports = router;
