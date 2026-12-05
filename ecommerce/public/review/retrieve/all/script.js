
let allReviews = [];

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    loadReviews();
});

// =============================================================
// LOAD ALL REVIEWS BELONGING TO THE LOGGED-IN MEMBER
// =============================================================
async function loadReviews() {
    const token = localStorage.getItem("token");

    try {
        const response = await fetch("/api/review/retrieve/all", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to retrieve reviews.");
        }

        allReviews = data.reviews || [];
        renderReviews(allReviews);

    } catch (error) {
        showMessage(error.message, "error");
        document.getElementById("reviewCount").textContent =
            "Unable to load reviews.";
    }
}

// =============================================================
// DISPLAY REVIEWS
// =============================================================
function renderReviews(reviews) {
    const reviewList = document.getElementById("reviewList");
    const reviewCount = document.getElementById("reviewCount");

    reviewCount.textContent =
        `You have written ${reviews.length} review${reviews.length !== 1 ? "s" : ""}.`;

    if (reviews.length === 0) {
        reviewList.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">📝</div>
                <h3>No reviews yet</h3>
                <p>You have not written any product reviews.</p>
                <a href="/product/retrieve" class="btn-review">
                    Browse Products
                </a>
            </div>
        `;
        return;
    }

    reviewList.innerHTML = reviews.map(review => {
        const stars = "★".repeat(review.rating) +
                      "☆".repeat(5 - review.rating);

        const date = review.createdAt
            ? new Date(review.createdAt).toLocaleDateString()
            : "N/A";

        return `
            <div class="product-card">
                <div class="product-body">

                    <div class="product-name">
                        ${escapeHTML(review.productName)}
                    </div>

                    <div class="product-meta">
                        <span style="color: #f5a623;">
                            ${stars}
                        </span>
                        <span>${review.rating}/5</span>
                    </div>

                    <p class="product-description">
                        ${escapeHTML(review.reviewText)}
                    </p>

                    <div class="product-country">
                        📅 Submitted: ${date}
                    </div>

                    <div class="review-actions">
                        <button
                            class="btn-review"
                            onclick="editReview(${review.reviewId})">
                            ✏️ Edit
                        </button>

                        <button
                            class="btn-review"
                            onclick="deleteReview(${review.reviewId})">
                            🗑️ Delete
                        </button>
                    </div>

                </div>
            </div>
        `;
    }).join("");
}

// =============================================================
// EDIT REVIEW
// =============================================================
function editReview(reviewId) {
    const review = allReviews.find(
        item => item.reviewId === reviewId
    );

    if (!review) {
        showMessage("Review not found.", "error");
        return;
    }

    localStorage.setItem("selectedReviewId", review.reviewId);
    localStorage.setItem("selectedProductId", review.productId);
    localStorage.setItem("selectedProductName", review.productName);
    localStorage.setItem("selectedReviewRating", review.rating);
    localStorage.setItem("selectedReviewText", review.reviewText);

    window.location.href = "/review/update";
}

// =============================================================
// DELETE REVIEW
// =============================================================
async function deleteReview(reviewId) {
    const confirmed = confirm(
        "Are you sure you want to delete this review? All comments under this review will also be deleted."
    );

    if (!confirmed) return;

    const token = localStorage.getItem("token");

    try {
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

        showMessage("Review deleted successfully.", "success");

        // Remove deleted review from the displayed list
        allReviews = allReviews.filter(
            review => review.reviewId !== reviewId
        );

        renderReviews(allReviews);

    } catch (error) {
        showMessage(error.message, "error");
    }
}

// =============================================================
// HELPER FUNCTIONS
// =============================================================
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function showMessage(text, type) {
    const message = document.getElementById("message");

    message.textContent = text;
    message.className = `message ${type}`;
}

function logout() {
    localStorage.clear();
    window.location.href = "/auth/login";
}
