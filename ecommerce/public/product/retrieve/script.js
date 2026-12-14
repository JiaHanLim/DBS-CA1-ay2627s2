let allProducts = [];

document.addEventListener("DOMContentLoaded", () => {
  const username = localStorage.getItem("username") || "User";
  document.getElementById("navUsername").textContent = username;

  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/auth/login";
    return;
  }
  loadProducts();
});

// =============================================================
// TODO: Implement this function to create a comment
// This function should:
// 1. Read the review ID and comment text from the form
// 2. Send a POST request to /api/comment/create
// 3. Display a success or error message
// =============================================================
function createComment(reviewId) {
  // TODO: Students to implement this function
}

// =============================================================
// TODO: Implement this function to delete a comment
// This function should:
// 1. Read the comment ID from the form
// 2. Send a DELETE request to /api/comment/delete
// 3. Display a success or error message
// =============================================================
function deleteComment(commentId) {
  // TODO: Students to implement this function
}

async function loadProducts() {
  const token = localStorage.getItem("token");
  try {
    const res = await fetch("/api/product/retrieve/all", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.success) {
      allProducts = data.products;
      renderProducts(allProducts);
    } else {
      showError(data.message);
    }
  } catch (err) {
    showError("Failed to load products. Please try again.");
  }
}

function renderProducts(products) {
  const grid = document.getElementById("productGrid");
  const countEl = document.getElementById("productCount");

  countEl.textContent = `Showing ${products.length} product${products.length !== 1 ? "s" : ""}`;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try adjusting your search or filter.</p>
      </div>`;
    return;
  }

  grid.innerHTML = products.map((p) => {
    const stockClass = p.stockQuantity === 0 ? "out" : p.stockQuantity < 20 ? "low" : "";
    const stockLabel = p.stockQuantity === 0 ? "Out of Stock" : `${p.stockQuantity} in stock`;

    return `
      <div class="product-card">
        <div class="product-image-wrapper">
          <div class="product-image-placeholder">🍶</div>
          <span class="product-type-badge">${escapeHTML(p.productType || "Bottle")}</span>
        </div>

        <div class="product-body">
          <div class="product-name">${escapeHTML(p.name)}</div>
          <div class="product-description">${escapeHTML(p.description || "No description available.")}</div>
          <div class="product-country">🌏 Made in ${escapeHTML(p.country || "N/A")}</div>

          <div class="product-meta">
            <span class="product-price">S$${parseFloat(p.unitPrice).toFixed(2)}</span>
            <span class="product-stock ${stockClass}">${stockLabel}</span>
          </div>

          <button class="btn-review" onclick="goToReview(${p.id}, '${encodeURIComponent(p.name)}')">
            ✍️ Write a Review
          </button>

          <div class="product-reviews" id="reviews-${p.id}">
            <p>Loading reviews...</p>
          </div>
        </div>
      </div>`;
  }).join("");

  // Load reviews for each displayed product
  products.forEach((product) => {
    loadProductReviews(product.id);
  });
}

async function loadProductReviews(productId) {
  const token = localStorage.getItem("token");
  const container = document.getElementById(`reviews-${productId}`);

  if (!container) return;

  try {
    const response = await fetch(`/api/product/retrieve/${productId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to load reviews.");
    }

    const reviews = data.reviews || [];

    if (reviews.length === 0) {
      container.innerHTML = `
        <div class="review-section">
          <h4>Customer Reviews</h4>
          <p>No reviews yet. Be the first to review this product!</p>
        </div>`;
      return;
    }

    container.innerHTML = `
      <div class="review-section">
        <h4>Customer Reviews (${reviews.length})</h4>

        ${reviews.map(review => {
          const stars = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
          const date = review.createdAt
            ? new Date(review.createdAt).toLocaleDateString()
            : "N/A";

          return `
            <div class="review-item">
              <div class="review-heading">
                <strong>${escapeHTML(review.memberUsername)}</strong>
                <span>${date}</span>
              </div>

              <div class="review-rating">
                ${stars} (${review.rating}/5)
              </div>

              <p>${escapeHTML(review.reviewText)}</p>

              <div id="comments-${review.id}">
                Loading comments...
              </div>
            </div>`;
        }).join("")}
      </div>`;

    // Load comments for each review
    reviews.forEach(review => {
      loadComments(review.id);
    });

  } catch (error) {
    container.innerHTML = `
      <p>Unable to load reviews: ${escapeHTML(error.message)}</p>`;
  }
}

async function loadComments(reviewId) {
  const token = localStorage.getItem("token");
  const container = document.getElementById(`comments-${reviewId}`);

  if (!container) return;

  try {
    const response = await fetch(
      `/api/comment/retrieve/${reviewId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to load comments.");
    }

    const comments = data.comments || [];

    if (comments.length === 0) {
      container.innerHTML = `
        <div class="comments-section">
          <h5>Comments (0)</h5>
          <p>No comments yet. Be the first to comment!</p>
        </div>`;
      return;
    }

    // Build a comment hierarchy
    const commentMap = {};

    comments.forEach(comment => {
      commentMap[comment.commentId] = {
        ...comment,
        replies: []
      };
    });

    const rootComments = [];

    comments.forEach(comment => {
      if (comment.parentCommentId === null) {
        rootComments.push(commentMap[comment.commentId]);
      } else if (commentMap[comment.parentCommentId]) {
        commentMap[comment.parentCommentId].replies.push(
          commentMap[comment.commentId]
        );
      }
    });

    // Display comments recursively
    function renderComment(comment) {
      const date = comment.createdAt
        ? new Date(comment.createdAt).toLocaleDateString()
        : "N/A";

      return `
        <div class="comment-item">
          <div class="comment-heading">
            <strong>${escapeHTML(comment.username)}</strong>
            <span>${date}</span>
          </div>

          <p>${escapeHTML(comment.commentText)}</p>

          <div class="comment-replies">
            ${comment.replies.map(reply => renderComment(reply)).join("")}
          </div>
        </div>`;
    }

    container.innerHTML = `
      <div class="comments-section">
        <h5>Comments (${comments.length})</h5>

        <div class="comment-list">
          ${rootComments.map(comment => renderComment(comment)).join("")}
        </div>
      </div>`;

  } catch (error) {
    container.innerHTML = `
      <p>Unable to load comments: ${escapeHTML(error.message)}</p>`;
  }
}

function filterProducts() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortFilter").value;

  let filtered = allProducts.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search) ||
      (p.description && p.description.toLowerCase().includes(search));
    const matchCategory = !category || p.productType === category;
    return matchSearch && matchCategory;
  });

  if (sort === "price-asc") filtered.sort((a, b) => a.unitPrice - b.unitPrice);
  else if (sort === "price-desc") filtered.sort((a, b) => b.unitPrice - a.unitPrice);
  else if (sort === "name-asc") filtered.sort((a, b) => a.name.localeCompare(b.name));

  renderProducts(filtered);
}

function goToReview(productId, productName) {
  localStorage.setItem("selectedProductId", productId);
  localStorage.setItem("selectedProductName", decodeURIComponent(productName));
  window.location.href = "/review/create";
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}

function showError(msg) {
  const el = document.getElementById("message");
  el.textContent = msg;
  el.className = "message error";
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}
