
const form = document.querySelector(".review-section form");
const ratingInput = document.getElementById("rating");
const reviewInput = document.getElementById("review");
const movieTitle = document.getElementById("movie-title");

const movieId = movieTitle.textContent
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-");

const storageKey = `moviehub-review-${movieId}`;

try {
  const savedReview = JSON.parse(localStorage.getItem(storageKey));

  if (savedReview) {
    ratingInput.value = savedReview.rating;
    reviewInput.value = savedReview.review;
  }
} catch {
}

const message = document.createElement("p");
message.setAttribute("role", "status");
form.appendChild(message);

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const reviewData = {
    rating: ratingInput.value,
    review: reviewInput.value.trim()
  };

  try {
    localStorage.setItem(storageKey, JSON.stringify(reviewData));
    message.textContent = "Review saved.";
  } catch {
    message.textContent = "Unable to save your review.";
  }
});
