
let allProducts = [];

// =============================================================
// INITIALISE PAGE
// =============================================================

document.addEventListener("DOMContentLoaded", () => {
  const username = localStorage.getItem("username") || "User";
  document.getElementById("navUsername").textContent = username;

  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "/auth/login";
    return;
  }

  // Register comment event listeners ONCE.
  const productGrid = document.getElementById("productGrid");

  productGrid.addEventListener("click", handleCommentClick);
  productGrid.addEventListener("submit", handleCommentSubmit);

  loadProducts();
});


// =============================================================
// LOAD PRODUCTS
// =============================================================

async function loadProducts() {
  const token = localStorage.getItem("token");

  try {
    const response = await fetch("/api/product/retrieve/all", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to load products.");
    }

    allProducts = data.products;
    renderProducts(allProducts);

  } catch (error) {
    showError(error.message);
  }
}


// =============================================================
// DISPLAY PRODUCTS
// =============================================================

function renderProducts(products) {
  const grid = document.getElementById("productGrid");
  const countEl = document.getElementById("productCount");

  countEl.textContent =
    `Showing ${products.length} product${products.length !== 1 ? "s" : ""}`;

  if (products.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <div class="no-results-icon">🔍</div>
        <h3>No products found</h3>
        <p>Try adjusting your search or filter.</p>
      </div>`;
    return;
  }

  grid.innerHTML = products.map(product => {
    const stockClass =
      product.stockQuantity === 0
        ? "out"
        : product.stockQuantity < 20
          ? "low"
          : "";

    const stockLabel =
      product.stockQuantity === 0
        ? "Out of Stock"
        : `${product.stockQuantity} in stock`;

    return `
      <div class="product-card">
        <div class="product-image-wrapper">
          <div class="product-image-placeholder">🍶</div>
          <span class="product-type-badge">
            ${escapeHTML(product.productType || "Bottle")}
          </span>
        </div>

        <div class="product-body">
          <div class="product-name">
            ${escapeHTML(product.name)}
          </div>

          <div class="product-description">
            ${escapeHTML(product.description || "No description available.")}
          </div>

          <div class="product-country">
            🌏 Made in ${escapeHTML(product.country || "N/A")}
          </div>

          <div class="product-meta">
            <span class="product-price">
              S$${parseFloat(product.unitPrice).toFixed(2)}
            </span>

            <span class="product-stock ${stockClass}">
              ${stockLabel}
            </span>
          </div>

          <button
            type="button"
            class="btn-review"
            onclick="goToReview(${product.id}, '${encodeURIComponent(product.name)}')">
            ✍️ Write a Review
          </button>

          <button
            type="button"
            class="btn-review"
            data-action="toggle-reviews"
            data-product-id="${product.id}">
            View Reviews ↓
          </button>

          <div
            class="product-reviews"
            id="reviews-${product.id}"
            hidden>
          </div>
        </div>
      </div>`;
  }).join("");
}

// =============================================================
// LOAD PRODUCT REVIEWS
// =============================================================

async function loadProductReviews(productId) {
  const token = localStorage.getItem("token");
  const container = document.getElementById(`reviews-${productId}`);

  if (!container) return;

  try {
    const response = await fetch(
      `/api/product/retrieve/${productId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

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
      const stars =
        "★".repeat(review.rating) +
        "☆".repeat(5 - review.rating);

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
          <p>Loading comments...</p>
        </div>
      </div>`;
    }).join("")}
            </div>`;

    reviews.forEach(review => {
      loadComments(review.id);
    });

    container.dataset.loaded = "true";

  } catch (error) {
    container.innerHTML = `
            <p>Unable to load reviews: ${escapeHTML(error.message)}</p>`;
  }
}

// =============================================================
// LOAD COMMENTS
// =============================================================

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

    // Build comment hierarchy.
    const commentMap = {};

    comments.forEach(comment => {
      commentMap[comment.commentId] = {
        ...comment,
        replies: []
      };
    });

    const rootComments = [];

    comments.forEach(comment => {
      const current = commentMap[comment.commentId];

      if (
        comment.parentCommentId === null ||
        comment.parentCommentId === undefined
      ) {
        rootComments.push(current);
      } else if (commentMap[comment.parentCommentId]) {
        commentMap[comment.parentCommentId].replies.push(current);
      }
    });

    container.innerHTML = `
            <div class="comments-section">

                <h5>Comments (${comments.length})</h5>

                <div class="comment-list">
                    ${rootComments.length > 0
        ? rootComments.map(comment => renderComment(comment)).join("")
        : `<p>No comments yet. Be the first to comment!</p>`
      }
                </div>

                ${renderCommentForm(reviewId)}

            </div>`;

  } catch (error) {
    container.innerHTML = `
            <p>Unable to load comments: ${escapeHTML(error.message)}</p>`;
  }
}


// =============================================================
// RENDER INDIVIDUAL COMMENT AND REPLIES
// =============================================================

function renderComment(comment) {
  const currentMemberId = getCurrentMemberId();

  const commentDate = comment.createdAt || comment.created_at;

  const date = commentDate && !isNaN(Date.parse(commentDate))
    ? new Date(commentDate).toLocaleDateString()
    : "N/A";

  const isOwner =
    currentMemberId !== null &&
    Number(comment.memberId) === currentMemberId;

  return `
        <div class="comment-item">

            <div class="comment-heading">
                <strong>${escapeHTML(comment.username)}</strong>
                <span>${date}</span>
            </div>

            <p>${escapeHTML(comment.commentText)}</p>

            <div class="comment-actions">

                <button
                    type="button"
                    class="btn-review"
                    data-action="reply"
                    data-comment-id="${comment.commentId}"
                    data-review-id="${comment.reviewId || ""}">
                    ↩️ Reply
                </button>

                ${isOwner
      ? `
                            <button
                                type="button"
                                class="btn-review"
                                data-action="delete"
                                data-comment-id="${comment.commentId}"
                                data-review-id="${comment.reviewId || ""}">
                                🗑️ Delete
                            </button>
                        `
      : ""
    }

            </div>

            <div
                class="reply-form-container"
                id="reply-form-${comment.commentId}"
                hidden>
            </div>

            <div class="comment-replies">
                ${comment.replies.map(reply => renderComment(reply)).join("")}
            </div>

        </div>`;
}


// =============================================================
// COMMENT FORM
// =============================================================

function renderCommentForm(reviewId, parentCommentId = null) {
  return `
        <form
            class="add-comment comment-form"
            data-review-id="${reviewId}"
            data-parent-comment-id="${parentCommentId ?? ""}">

            <textarea
                name="commentText"
                placeholder="${parentCommentId === null
      ? "Write a comment..."
      : "Write a reply..."
    }"
                rows="3"
                required
                maxlength="2000"></textarea>

            <button type="submit" class="btn-review">
                ${parentCommentId === null ? "Post Comment" : "Post Reply"}
            </button>

            <p class="comment-message" aria-live="polite"></p>

        </form>`;
}


// =============================================================
// HANDLE REPLY BUTTON
// =============================================================

async function handleCommentClick(event) {
  const button = event.target.closest("[data-action]");

  if (!button) return;

  const action = button.dataset.action;

  // Expand or collapse product reviews.
  if (action === "toggle-reviews") {
    const productId = Number(button.dataset.productId);
    const container = document.getElementById(`reviews-${productId}`);

    if (!container) return;

    container.hidden = !container.hidden;

    if (container.hidden) {
      button.textContent = "View Reviews ↓";
      return;
    }

    button.textContent = "Hide Reviews ↑";

    // Only retrieve reviews the first time the section is opened.
    if (container.dataset.loaded !== "true") {
      container.innerHTML = "<p>Loading reviews...</p>";
      await loadProductReviews(productId);
    }

    return;
  }

  const commentId = Number(button.dataset.commentId);

  // Handle replies.
  if (action === "reply") {
    const container = document.getElementById(`reply-form-${commentId}`);

    if (!container) return;

    container.hidden = !container.hidden;

    if (!container.hidden && !container.innerHTML.trim()) {
      const commentItem = button.closest(".comment-item");
      const reviewContainer = commentItem.closest("[id^='comments-']");
      const reviewId = Number(reviewContainer.id.replace("comments-", ""));

      container.innerHTML = renderCommentForm(reviewId, commentId);
    }
  }

  // Handle comment deletion.
  if (action === "delete") {
    const reviewContainer = button.closest("[id^='comments-']");
    const reviewId = Number(reviewContainer.id.replace("comments-", ""));

    deleteComment(commentId, reviewId);
  }
}

// =============================================================
// HANDLE COMMENT FORM SUBMISSION
// =============================================================

async function handleCommentSubmit(event) {
  const form = event.target.closest(".comment-form");

  if (!form) return;

  event.preventDefault();

  const reviewId = Number(form.dataset.reviewId);
  const parentValue = form.dataset.parentCommentId;

  const parentCommentId = parentValue
    ? Number(parentValue)
    : null;

  const input = form.querySelector("textarea");
  const button = form.querySelector("button");
  const message = form.querySelector(".comment-message");

  const commentText = input.value.trim();

  if (!commentText) {
    message.textContent = "Please enter a comment.";
    message.style.color = "red";
    return;
  }

  const token = localStorage.getItem("token");

  try {
    button.disabled = true;
    button.textContent = "Posting...";

    message.textContent = "";

    const response = await fetch("/api/comment/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        reviewId,
        commentText,
        parentCommentId
      })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to post comment.");
    }

    await loadComments(reviewId);

  } catch (error) {
    message.textContent = error.message;
    message.style.color = "red";

    button.disabled = false;
    button.textContent =
      parentCommentId === null ? "Post Comment" : "Post Reply";
  }
}


// =============================================================
// DELETE COMMENT
// =============================================================

async function deleteComment(commentId, reviewId) {
  const confirmed = confirm(
    "Are you sure you want to delete this comment? Any replies under it will also be deleted."
  );

  if (!confirmed) return;

  const token = localStorage.getItem("token");

  try {
    const response = await fetch(
      `/api/comment/delete/${commentId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || "Failed to delete comment.");
    }

    await loadComments(reviewId);

  } catch (error) {
    alert(error.message);
  }
}


// =============================================================
// GET CURRENT MEMBER ID FROM JWT
// =============================================================

function getCurrentMemberId() {
  try {
    const token = localStorage.getItem("token");

    if (!token) return null;

    const payload = token.split(".")[1];
    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    );

    return Number(decoded.id);

  } catch (error) {
    console.error("Unable to read member ID from token:", error);
    return null;
  }
}


// =============================================================
// PRODUCT SEARCH, FILTER AND SORT
// =============================================================

function filterProducts() {
  const search = document.getElementById("searchInput").value.toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const sort = document.getElementById("sortFilter").value;

  let filtered = allProducts.filter(product => {
    const matchSearch =
      product.name.toLowerCase().includes(search) ||
      (product.description &&
        product.description.toLowerCase().includes(search));

    const matchCategory =
      !category || product.productType === category;

    return matchSearch && matchCategory;
  });

  if (sort === "price-asc") {
    filtered.sort((a, b) => a.unitPrice - b.unitPrice);
  } else if (sort === "price-desc") {
    filtered.sort((a, b) => b.unitPrice - a.unitPrice);
  } else if (sort === "name-asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  renderProducts(filtered);
}


// =============================================================
// NAVIGATION
// =============================================================

function goToReview(productId, productName) {
  localStorage.setItem("selectedProductId", productId);
  localStorage.setItem(
    "selectedProductName",
    decodeURIComponent(productName)
  );

  window.location.href = "/review/create";
}

function logout() {
  localStorage.clear();
  window.location.href = "/auth/login";
}


// =============================================================
// HELPER FUNCTIONS
// =============================================================

function showError(message) {
  const element = document.getElementById("message");
  element.textContent = message;
  element.className = "message error";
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
