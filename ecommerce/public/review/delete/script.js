
document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    // Retrieve selected review information
    const reviewId = localStorage.getItem("selectedReviewId");
    const productName = localStorage.getItem("selectedProductName");
    const rating = localStorage.getItem("selectedReviewRating");
    const reviewText = localStorage.getItem("selectedReviewText");

    // Check whether a review was selected
    if (!reviewId) {
        document.getElementById("productName").textContent =
            "No review selected";

        showMessage(
            "Please return to My Reviews and select a review to delete.",
            "error"
        );

        document.getElementById("deleteButton").disabled = true;
        return;
    }

    // Display selected review information
    document.getElementById("productName").textContent =
        productName || "Selected Product";

    document.getElementById("rating").textContent =
        "★".repeat(Number(rating)) + "☆".repeat(5 - Number(rating)) +
        ` (${rating}/5)`;

    document.getElementById("reviewText").textContent =
        reviewText || "No review text available.";

    // Handle delete button
    document.getElementById("deleteButton")
        .addEventListener("click", deleteReview);
});

// =============================================================
// DELETE REVIEW AND ASSOCIATED COMMENTS
// =============================================================
async function deleteReview() {
    const token = localStorage.getItem("token");
    const reviewId = localStorage.getItem("selectedReviewId");

    if (!reviewId) {
        showMessage("No review selected.", "error");
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete this review?\n\n" +
        "All comments and replies associated with it will also be permanently deleted."
    );

    if (!confirmed) return;

    const deleteButton = document.getElementById("deleteButton");

    try {
        deleteButton.disabled = true;
        deleteButton.textContent = "Deleting...";

        const response = await fetch(
            `/api/review/delete/${reviewId}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to delete review.");
        }

        showMessage(
            "Review and its associated comments were deleted successfully!",
            "success"
        );

        // Clear selected review information
        localStorage.removeItem("selectedReviewId");
        localStorage.removeItem("selectedReviewRating");
        localStorage.removeItem("selectedReviewText");
        localStorage.removeItem("selectedProductId");
        localStorage.removeItem("selectedProductName");

        setTimeout(() => {
            window.location.href = "/review/retrieve/all";
        }, 1500);

    } catch (error) {
        showMessage(error.message, "error");
        deleteButton.disabled = false;
        deleteButton.textContent = "Delete Review";
    }
}

// =============================================================
// DISPLAY MESSAGE
// =============================================================
function showMessage(text, type) {
    const message = document.getElementById("message");

    message.textContent = text;
    message.className = `message ${type}`;
}

// =============================================================
// LOGOUT
// =============================================================
function logout() {
    localStorage.clear();
    window.location.href = "/auth/login";
}
