document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "/auth/login";
        return;
    }

    const username = localStorage.getItem("username") || "User";
    document.getElementById("navUsername").textContent = username;

    // Retrieve selected product information
    const productId = localStorage.getItem("selectedProductId");
    const productName = localStorage.getItem("selectedProductName");

    // Display selected product
    document.getElementById("productName").textContent =
        productName || "No product selected";

    // Stop submission if no product was selected
    if (!productId) {
        showMessage(
            "Please return to the product page and select a product.",
            "error"
        );
        document.getElementById("reviewForm").style.display = "none";
        return;
    }

    // Handle review submission
    document.getElementById("reviewForm").addEventListener("submit", submitReview);
});

async function submitReview(event) {
    event.preventDefault();

    const token = localStorage.getItem("token");
    const productId = localStorage.getItem("selectedProductId");

    const rating = document.getElementById("rating").value;
    const reviewText = document.getElementById("reviewText").value.trim();

    const submitButton = document.querySelector(".btn-submit");

    if (!rating || !reviewText) {
        showMessage("Please provide a rating and review.", "error");
        return;
    }

    try {
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        const response = await fetch("/api/review/create", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                productId: Number(productId),
                rating: Number(rating),
                reviewText: reviewText
            })
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to submit review.");
        }

        showMessage("Your review was submitted successfully!", "success");

        document.getElementById("reviewForm").reset();

        setTimeout(() => {
            window.location.href = "/product/retrieve";
        }, 1500);

    } catch (error) {
        showMessage(error.message, "error");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Review";
    }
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
