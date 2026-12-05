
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
        showMessage("No review selected. Please select a review to update.", "error");
        document.getElementById("reviewForm").style.display = "none";
        return;
    }

    // Display existing review information
    document.getElementById("productName").textContent =
        productName || "Selected Product";

    document.getElementById("rating").value = rating || "";
    document.getElementById("reviewText").value = reviewText || "";

    // Handle form submission
    document.getElementById("reviewForm").addEventListener("submit", updateReview);
});

// =============================================================
// UPDATE REVIEW
// =============================================================
async function updateReview(event) {
    event.preventDefault();

    const token = localStorage.getItem("token");
    const reviewId = localStorage.getItem("selectedReviewId");

    const rating = document.getElementById("rating").value;
    const reviewText = document.getElementById("reviewText").value.trim();

    const submitButton = document.querySelector(".btn-submit");

    if (!rating || !reviewText) {
        showMessage("Please provide a rating and review.", "error");
        return;
    }

    try {
        submitButton.disabled = true;
        submitButton.textContent = "Updating...";

        const response = await fetch(`/api/review/update/${reviewId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                rating: Number(rating),
                reviewText: reviewText
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to update review.");
        }

        showMessage("Review updated successfully!", "success");

        // Return to My Reviews after successful update
        setTimeout(() => {
            window.location.href = "/review/retrieve/all";
        }, 1500);

    } catch (error) {
        showMessage(error.message, "error");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Update Review";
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
