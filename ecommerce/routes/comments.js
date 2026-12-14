const express = require("express");
const router = express.Router();

const commentController = require("../controllers/commentController");
const { verifyToken } = require("../middleware/auth");

// All comment routes require authentication
router.use(verifyToken);

// Create a comment or reply
router.post("/create", commentController.createComment);

// Retrieve comments for a review
router.get("/retrieve/:reviewId", commentController.getComments);

// Delete a comment
router.delete("/delete/:id", commentController.deleteComment);

module.exports = router;