const { query } = require("../config/database");

// Create a comment or reply
const createComment = async (
    reviewId,
    memberId,
    commentText,
    parentCommentId = null
) => {
    const result = await query(
        `SELECT public.create_comment($1, $2, $3, $4) AS comment_id`,
        [reviewId, memberId, commentText, parentCommentId]
    );

    return result.rows[0].commentId;
};

// Retrieve comments belonging to a review
const getComments = async (reviewId) => {
    const result = await query(
        `SELECT * FROM public.get_comments($1)`,
        [reviewId]
    );

    return result.rows;
};

// Delete a comment
const deleteComment = async (commentId, memberId) => {
    const result = await query(
        `SELECT public.delete_comment($1, $2) AS comment_id`,
        [commentId, memberId]
    );

    return result.rows[0].commentId;
};

module.exports = {
    createComment,
    getComments,
    deleteComment
};
