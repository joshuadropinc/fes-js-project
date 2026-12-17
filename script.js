const moviesGrid = document.querySelector(".movies__grid");
const searchInput = document.querySelector("#searchInput");
const searchForm = document.querySelector("#searchForm");
const resultsInfo = document.querySelector("#resultsInfo");
const resultsFooter = document.querySelector(".resultsFooter");
const resultsTitle = document.querySelector(".logo__title");
let currentSort = "default";
let currentSearch = "christmas";


async function loadMovies(filter, searchTerm=currentSearch) {
  searchTerm = searchTerm.charAt(0).toUpperCase() + searchTerm.slice(1);
  movieLoadingCard(); 

  try {
    const response = await fetch(`https://www.omdbapi.com/?apikey=8b00d343&s=${encodeURIComponent(searchTerm)}`);

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const moviesData = await response.json();

      if (!moviesData.Search || moviesData.Search.length === 0) {
        moviesGrid.textContent = "No movies found.";
        resultsInfo.innerHTML = `Showing: ${searchTerm}`;
        return;
      }

    let movies = moviesData.Search;
    console.log(movies);

    if (filter === "a-z") {
        movies.sort((a, b) => a.Title.localeCompare(b.Title));
      } else if (filter === "z-a") {
        movies.sort((a, b) => b.Title.localeCompare(a.Title));
      } else if (filter === "oldest") {
        movies.sort((a, b) => a.Year - b.Year);
      } else if (filter === "newest") {
        movies.sort((a, b) => b.Year - a.Year);
      }

    moviesGrid.innerHTML = movies.map((movie) => createMovieCard(movie)).join("");
    resultsInfo.innerHTML = `Showing: ${searchTerm}`;
    resultsFooter.innerHTML =`© 2024 Josh's ${searchTerm} Movie List. All rights reserved.`;
    resultsTitle.innerHTML = `Josh's ${searchTerm} Movie List`;
      unavailablePoster();
    } catch (error) {
      console.error("Could not load movies:", error);
      moviesGrid.textContent = "Sorry, Something went wrong while loading movies.";
    } 
}

function unavailablePoster() {
  moviesGrid.querySelectorAll(".movie__card--img").forEach((poster) => {
    poster.addEventListener("error", () => {
      const placeholder = document.createElement("div");
      placeholder.className = "movie-card__poster-placeholder";
      placeholder.setAttribute("role", "img");
      placeholder.setAttribute("aria-label", "Poster not available");
      placeholder.textContent = "Poster not available";
      poster.replaceWith(placeholder);
      }, { once: true });
  });
}

function filterMovies(event) {
  currentSort = event.target.value;
  loadMovies(currentSort, currentSearch);
  console.log(event.target.value);
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  resultsInfo.innerHTML = `Showing: `;
  const searchTerm = searchInput.value.trim();

  if (searchTerm) {
      currentSearch = searchTerm;
      loadMovies(currentSort, currentSearch);
    }; 
});

loadMovies();

function createMovieCard(movie) {
  return `<div class="movie__card">
      <img
        class="movie__card--img"
        src="${movie.Poster}"
        alt="${movie.Title} poster"/>
      <h2 class="movie__card--title">${movie.Title}</h2>
      <p class="movie__card--year">${movie.Year}</p>
    </div>`;
}

function movieLoadingCard(count = 10) {
  moviesGrid.innerHTML = Array.from({ length: count }, () => `
    <div class="movie__card">
      <div class="movie__card--loading">
        <i class="fas fa-spinner"></i>
      </div>
    </div>
    `).join("");
}