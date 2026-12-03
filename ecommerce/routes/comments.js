const express = require("express");
const router = express.Router();

const commentController = require("../controllers/commentController");
const { verifyToken } = require("../middleware/auth");

// All comment routes require authentication
router.use(verifyToken);

// Create a comment or reply
router.post("/create", commentController.createComment);

// Retrieve comments belonging to a review
router.get("/retrieve/:reviewId", commentController.getComments);

// Delete an existing comment
router.delete("/delete/:id", commentController.deleteComment);

module.exports = router;