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

    const deleteButton = document.getElementById("deleteButton");
    const deleteModal = document.getElementById("deleteModal");
    const cancelDeleteButton = document.getElementById("cancelDeleteButton");
    const confirmDeleteButton = document.getElementById("confirmDeleteButton");

    // Check whether a review was selected
    if (!reviewId) {
        document.getElementById("productName").textContent =
            "No review selected";

        showMessage(
            "Please return to My Reviews and select a review to delete.",
            "error"
        );

        deleteButton.disabled = true;
        return;
    }

    // Display selected review information
    document.getElementById("productName").textContent =
        productName || "Selected Product";

    document.getElementById("rating").textContent =
        "★".repeat(Number(rating)) +
        "☆".repeat(5 - Number(rating)) +
        ` (${rating}/5)`;

    document.getElementById("reviewText").textContent =
        reviewText || "No review text available.";

    // Open confirmation popup
    deleteButton.addEventListener("click", () => {
        deleteModal.classList.remove("hidden");
        confirmDeleteButton.focus();
    });

    // Cancel deletion
    cancelDeleteButton.addEventListener("click", closeDeleteModal);

    // Confirm deletion
    confirmDeleteButton.addEventListener("click", deleteReview);

    // Close popup when clicking outside the modal
    deleteModal.addEventListener("click", (event) => {
        if (event.target === deleteModal &&
            !confirmDeleteButton.disabled) {
            closeDeleteModal();
        }
    });

    // Close popup using Escape key
    document.addEventListener("keydown", (event) => {
        if (
            event.key === "Escape" &&
            !deleteModal.classList.contains("hidden") &&
            !confirmDeleteButton.disabled
        ) {
            closeDeleteModal();
        }
    });
});

// =============================================================
// OPEN / CLOSE CONFIRMATION POPUP
// =============================================================
function closeDeleteModal() {
    const deleteModal = document.getElementById("deleteModal");

    deleteModal.classList.add("hidden");
}

// =============================================================
// DELETE REVIEW AND ASSOCIATED COMMENTS
// =============================================================
async function deleteReview() {
    const token = localStorage.getItem("token");
    const reviewId = localStorage.getItem("selectedReviewId");

    if (!reviewId) {
        closeDeleteModal();
        showMessage("No review selected.", "error");
        return;
    }

    const deleteButton = document.getElementById("deleteButton");
    const confirmDeleteButton = document.getElementById("confirmDeleteButton");
    const cancelDeleteButton = document.getElementById("cancelDeleteButton");

    try {
        // Prevent repeated clicks
        confirmDeleteButton.disabled = true;
        cancelDeleteButton.disabled = true;
        deleteButton.disabled = true;

        confirmDeleteButton.textContent = "Deleting...";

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

        // Close popup and display success message
        closeDeleteModal();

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
        closeDeleteModal();

        showMessage(error.message, "error");

        // Restore buttons if deletion fails
        deleteButton.disabled = false;
        confirmDeleteButton.disabled = false;
        cancelDeleteButton.disabled = false;
        confirmDeleteButton.textContent = "Delete Review";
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
