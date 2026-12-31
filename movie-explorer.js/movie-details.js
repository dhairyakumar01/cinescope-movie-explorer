
const urlParams = new URLSearchParams(window.location.search);
const idFromURL = urlParams.get('id');
const typeFromURL = urlParams.get('type');
const searchFromURL = urlParams.get('search');
const backHomeLink = document.querySelector(".back-home");

backHomeLink.addEventListener("click", (event) => {
    event.preventDefault();
    if (searchFromURL) {
        window.location.href =
            `movie-explorer_mainpage.html?search=${encodeURIComponent(searchFromURL)}`;
    } else {
        window.location.href = "movie-explorer_mainpage.html";
    }
});

const detailsPoster = document.querySelector(".js-details-poster");
const detailsType = document.querySelector(".js-details-type");
const detailsTitle = document.querySelector(".js-details-title");
const detailsRating = document.querySelector(".js-details-rating");
const detailsRelease = document.querySelector(".js-details-release");
const detailsGenres = document.querySelector(".js-details-genres");
const detailsOverview = document.querySelector(".js-details-overview");
const detailsReleaseDate = document.querySelector(".js-details-release-date");
const detailsRuntime = document.querySelector(".js-details-runtime");
const detailsStatus = document.querySelector(".js-details-status");
const detailsGenresList = document.querySelector(".js-details-genres-list");
const accessToken = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJmMzhmNzUxM2U3OTU0YjFjZmExOTc5N2JjODM5YjIxYiIsIm5iZiI6MTc4OTgwNDQ3Ny41NTYsInN1YiI6IjZhYWUzZmJkNTZlZTMyMGRjNTY2ZjE1YyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.OTToIjjKghrj5ANsqEoDgdmSMqI-BRVnDO8czWKn1KY";
const detailsCast = document.querySelector(".js-details-cast");
const watchTrailerButton = document.querySelector(".js-watch-trailer");
const trailerModal = document.querySelector(".js-trailer-modal");
const trailerIframe = document.querySelector(".js-trailer-iframe");
const trailerCloseButtons = document.querySelectorAll(".js-trailer-close");
const loadingState = document.querySelector(".js-loading-state");
const errorState = document.querySelector(".js-error-state");
const errorMessage = document.querySelector(".js-error-message");
const retryButton = document.querySelector(".js-retry");
if (!idFromURL ||!typeFromURL ||!["movie", "tv"].includes(typeFromURL)) {
    loadingState.classList.remove("is-visible");
    errorMessage.textContent =
        "Invalid or missing movie/series information in the URL.";
    errorState.classList.add("is-visible");
} else {
    getMovieDetails();
}

async function getMovieDetails() {
    loadingState.classList.add("is-visible");
    errorState.classList.remove("is-visible");
    try {
        const finalURL = `https://api.tmdb.org/3/${typeFromURL}/${idFromURL}`;
        const response = await fetch(finalURL, {
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
        });
        if (!response.ok) {
            throw new Error('Movie/Series not found');
        }
        const movieDetailsData = await response.json();

        
        const fallbackPoster = "images/Cinematic Poster Unavailable Placeholder.png";
        detailsPoster.src = movieDetailsData.poster_path? `https://image.tmdb.org/t/p/w500${movieDetailsData.poster_path}`: fallbackPoster;
        detailsPoster.onerror = () => {
            detailsPoster.onerror = null;
            detailsPoster.src = fallbackPoster;
        };
        detailsPoster.alt = movieDetailsData.title || movieDetailsData.name;
        detailsType.textContent = typeFromURL === "movie" ? "Movie" : "TV Series";
        detailsTitle.textContent = movieDetailsData.title || movieDetailsData.name;
        detailsRating.textContent =typeof movieDetailsData.vote_average === "number"
            ? `★ ${movieDetailsData.vote_average.toFixed(1)}`
            : "Rating unavailable";
        detailsRelease.textContent =(movieDetailsData.release_date || movieDetailsData.first_air_date || "").slice(0, 4);
        detailsOverview.textContent =movieDetailsData.overview || "No overview available.";
        const genres = movieDetailsData.genres || [];
        const genresHTML = genres.length
                ? genres.map((genre) => `<span class="genre-pill">${genre.name}</span>`).join("")
                : "<span class=\"genre-pill\">Genres unavailable</span>";
        detailsGenres.innerHTML = genresHTML;
        detailsGenresList.innerHTML = genresHTML;
        detailsReleaseDate.textContent = movieDetailsData.release_date || movieDetailsData.first_air_date || "N/A";
            if (typeFromURL === "movie") {
                detailsRuntime.textContent = movieDetailsData.runtime
                    ? `${movieDetailsData.runtime} min`
                    : "N/A";
            }
            else {
                const episodeRuntime = movieDetailsData.episode_run_time;
                if (episodeRuntime && episodeRuntime.length > 0) {
                    detailsRuntime.textContent = `${episodeRuntime[0]} min/episode`;
                } else {
                    detailsRuntime.textContent = "Runtime unavailable";
                }
            }
        detailsStatus.textContent = movieDetailsData.status || "N/A";
        await Promise.all([ 
            creditsCast(),
            getTrailer()
        ]);
    }
    catch (error) {
        console.error("Failed to load movie details:", error);
        errorMessage.textContent =
            "We couldn't load this movie or series. Please try again.";
        errorState.classList.add("is-visible");
    }
    finally {
        loadingState.classList.remove("is-visible");
    }

}



async function getTrailer() {
    const videosURL =`https://api.tmdb.org/3/${typeFromURL}/${idFromURL}/videos`;
    const videosResponse = await fetch(videosURL, {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });

    if (!videosResponse.ok) {
        throw new Error("Trailer information not found");
    }

    const videosData = await videosResponse.json();

    const trailer = videosData.results.find((video) => {
        return (
            video.site === "YouTube" &&
            video.type === "Trailer"
        );
    });

    if (!trailer) {
        watchTrailerButton.disabled = true;
        watchTrailerButton.textContent = "Trailer Unavailable";
        return;
    }

    watchTrailerButton.disabled = false;
    watchTrailerButton.textContent = "Watch Trailer";

    watchTrailerButton.onclick = () => {
        trailerIframe.src =
            `https://www.youtube.com/embed/${trailer.key}?autoplay=1`;

        trailerModal.classList.add("is-visible");
    };

    trailerCloseButtons.forEach((button) => {
        button.onclick = closeTrailerModal;
    });
    const trailerBackdrop =document.querySelector(".js-trailer-backdrop");
    trailerBackdrop.onclick = closeTrailerModal;
}
async function creditsCast() {
    const creditsURL = `https://api.tmdb.org/3/${typeFromURL}/${idFromURL}/credits`;
    const creditsResponse = await fetch(creditsURL, {
        headers: {
            Authorization: `Bearer ${accessToken}`
        }
    });

    if (!creditsResponse.ok) {
        throw new Error("Cast information not found");
    }

    const creditsData = await creditsResponse.json();
    const cast = creditsData.cast || [];
    if (cast.length === 0) {
        detailsCast.innerHTML =
            "<p class='cast-unavailable'>Cast information unavailable.</p>";
        return;
    }
    const topCast = cast.slice(0, 10);
    const fallbackPoster = "images/Cinematic Poster Unavailable Placeholder.png";
    detailsCast.innerHTML = topCast.map((actor) => {
        const profileImage = actor.profile_path
            ? `https://image.tmdb.org/t/p/w185${actor.profile_path}`
            : fallbackPoster;

        return `
            <article class="cast-card">
                <div class="cast-card__portrait">
                    <img
                        src="${profileImage}"
                        alt="${actor.name}"
                        onerror="this.onerror=null; this.src='images/Cinematic Poster Unavailable Placeholder.png';"
                    >
                </div>
                <h3>${actor.name}</h3>
                <p>${actor.character || "Unknown character"}</p>
            </article>
        `;
    }).join("");
}

retryButton.addEventListener("click", () => {
    getMovieDetails();
});





function closeTrailerModal() {
    trailerModal.classList.remove("is-visible");
    trailerIframe.src = "";
}








