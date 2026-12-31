const accessToken = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJmMzhmNzUxM2U3OTU0YjFjZmExOTc5N2JjODM5YjIxYiIsIm5iZiI6MTc4OTgwNDQ3Ny41NTYsInN1YiI6IjZhYWUzZmJkNTZlZTMyMGRjNTY2ZjE1YyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.OTToIjjKghrj5ANsqEoDgdmSMqI-BRVnDO8czWKn1KY";
const params = new URLSearchParams(window.location.search);
const selectedGenre = params.get("genre");

const genreIDs = {
    action: 28,
    drama: 18,
    comedy: 35,
    "sci-fi": 878,
    thriller: 53,
    animation: 16
};

const genreTitle = document.querySelector("#genre-title");
const genreDescription = document.querySelector("#genre-description");
const movieGrid = document.querySelector("#genre-movie-grid");
const loadingMessage = document.querySelector("#genre-loading");
const errorMessage = document.querySelector("#genre-error");

async function loadGenreMovies() {
    const genreID = genreIDs[selectedGenre];

    if (!genreID) {
        loadingMessage.hidden = true;
        errorMessage.textContent =
            "Invalid genre. Please select a genre from the homepage.";
        errorMessage.hidden = false;
        return;
    }

    const formattedGenre = selectedGenre === "sci-fi"
        ? "Sci-Fi"
        : selectedGenre.charAt(0).toUpperCase() + selectedGenre.slice(1);

    genreTitle.textContent = `${formattedGenre} Movies`;
    genreDescription.textContent =
        `Explore popular ${formattedGenre} movies.`;

    try {
        const url =
            `https://api.tmdb.org/3/discover/movie?with_genres=${genreID}&sort_by=popularity.desc`;

        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });

        if (!response.ok) {
            throw new Error("Failed to fetch genre movies.");
        }

        const data = await response.json();

        const movies = data.results.filter((movie) => {
            return movie.id && movie.title && movie.poster_path;
        });

        if (movies.length === 0) {
            errorMessage.textContent =
                "No movies were found for this genre.";
            errorMessage.hidden = false;
            return;
        }

        movieGrid.innerHTML = movies.map((movie) => {
            const releaseYear = movie.release_date
                ? movie.release_date.slice(0, 4)
                : "Release date unavailable";

            const rating = Number(movie.vote_average).toFixed(1);

            return `
                <article class="movie-card">

                    <div class="movie-card__poster">
                        <img
                            src="https://image.tmdb.org/t/p/w500${movie.poster_path}"
                            alt="${movie.title}"
                            loading="lazy"
                        >

                        <span class="movie-card__rating">
                            ★ ${rating}
                        </span>

                        <span class="movie-card__type">
                            FILM
                        </span>
                    </div>

                    <div class="movie-card__body">
                        <h3>${movie.title}</h3>

                        <p>
                            ${releaseYear}
                            <span>·</span>
                            Movie
                        </p>

                        <a
                            href="movie_details.html?id=${movie.id}&type=movie"
                        >
                            View story <span>→</span>
                        </a>
                    </div>

                </article>
            `;
        }).join("");

    } catch (error) {
        console.error("Genre movies error:", error);

        errorMessage.textContent =
            "We couldn't load movies right now. Please try again.";
        errorMessage.hidden = false;

    } finally {
        loadingMessage.hidden = true;
    }
}

loadGenreMovies();