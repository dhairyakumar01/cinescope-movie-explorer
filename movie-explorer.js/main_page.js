

const searchForm = document.querySelector(".js-search-form");
const searchInput=document.querySelector(".js-search-input")
const searchBtn=document.querySelector(".js-search-submit")
const apiKey = 'f38f7513e7954b1cfa19797bc839b21b';
const accessToken = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJmMzhmNzUxM2U3OTU0YjFjZmExOTc5N2JjODM5YjIxYiIsIm5iZiI6MTc4OTgwNDQ3Ny41NTYsInN1YiI6IjZhYWUzZmJkNTZlZTMyMGRjNTY2ZjE1YyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.OTToIjjKghrj5ANsqEoDgdmSMqI-BRVnDO8czWKn1KY";
const trendingMoviesGrid = document.querySelector(".js-trending-movies");
const searchedMoviesGrid = document.querySelector(".js-searched-movies");
const trendingSeriesGrid = document.querySelector(".js-trending-series");
const searchedSeriesGrid = document.querySelector(".js-searched-series");
const loadingState = document.querySelector(".js-loading-state");
const noResultsState = document.querySelector(".js-empty-state");
const emptyQuery = document.querySelector(".js-empty-query");
const errorState = document.querySelector(".js-error-state");
const urlParams = new URLSearchParams(window.location.search);
const searchFromURL = urlParams.get('search');



async function movieAppWorking(searchTerm) {
    try {
       const searchInputValue= searchTerm || searchInput.value.trim();
        if(searchInputValue === ""){
            searchInput.placeholder = 'please type first!!';
            searchForm.classList.add('error');
            return
        }
        const newURL = new URL(window.location.href);
        newURL.searchParams.set("search", searchInputValue);
        history.replaceState(null, "", newURL);
        searchedMoviesGrid.innerHTML = "";
        searchedSeriesGrid.innerHTML = "";
        noResultsState.classList.remove("is-visible");
        errorState.classList.remove("is-visible");
        loadingState.classList.add("is-visible");
        const url = `https://api.tmdb.org/3/search/multi?query=${encodeURIComponent(searchInputValue)}`;
        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        });
        loadingState.classList.remove("is-visible");

        if (!response.ok) {
            throw new Error('Movie/Series not found');
        }

        const data = await response.json();
        const movies = data.results.filter((result) => {
            return (
                result.media_type === 'movie' &&
                result.poster_path &&
                result.title &&
                result.release_date &&
                result.vote_average &&
                result.id
            );
        });

        const series = data.results.filter((result) => {
            return (
                result.media_type === 'tv' &&
                result.poster_path &&
                result.name &&
                result.first_air_date &&
                result.vote_average &&
                result.id
            );
        });
        const moviesSection = document.getElementById('searched-movies');
        const seriesSection = document.getElementById('searched-series');
        if(movies.length>0){
            const moviesHtml = movies.map((movie) => {
                return movieCard(movie);
            }).join('');
            searchedMoviesGrid.innerHTML = moviesHtml;
        }

        if(series.length > 0){
            const seriesHtml = series.map((show) => {
                return seriesCard(show);
            }).join('');
            searchedSeriesGrid.innerHTML = seriesHtml;
        }
        window.scrollTo({
            top: moviesSection.offsetTop,
            behavior: 'smooth'
        });
        if (movies.length === 0 && series.length === 0) {
            emptyQuery.textContent = searchInputValue;
            noResultsState.classList.add("is-visible");
            window.scrollTo({
                top: noResultsState.offsetTop,
                behavior: 'smooth'
            });
            return;
        }
        noResultsState.classList.remove("is-visible"); 
    } 
    catch (error) {
        loadingState.classList.remove("is-visible");
        errorState.classList.add("is-visible");
         window.scrollTo({
            top: errorState.offsetTop,
            behavior: 'smooth'
        });
    }
}  


searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    movieAppWorking();
    
});

function movieCard(movie) {
    const movieHtml = `
        <article class="movie-card">

            <div class="movie-card__poster">

                <img
                    src="https://image.tmdb.org/t/p/w500${movie.poster_path}"
                    alt="${movie.title}"
                    onerror="this.onerror=null; this.src='../images/Cinematic Poster Unavailable Placeholder.png';"
                >

                <span class="movie-card__rating">
                    ★ ${movie.vote_average.toFixed(1)}
                </span>

                <span class="movie-card__type">
                    FILM
                </span>

            </div>

            <div class="movie-card__body">

                <h3>
                    ${movie.title}
                </h3>

                <p>
                    ${ movie.release_date.slice(0, 4) }
                    <span>·</span>
                    Movie
                </p>
                
                <a
                    href="movie_details.html?id=${movie.id}&type=movie&search=${encodeURIComponent(searchInput.value.trim() || searchFromURL || "")}">
                    View story
                    <span>→</span>
                </a>

            </div>

        </article>
    `;
    return movieHtml;
}

function seriesCard(show) {
    const seriesHtml = `
        <article class="movie-card">

            <div class="movie-card__poster">

                <img
                    src="https://image.tmdb.org/t/p/w500${show.poster_path}"
                    alt="${show.name}"
                    onerror="this.onerror=null; this.src='../images/Cinematic Poster Unavailable Placeholder.png';"
                >

                <span class="movie-card__rating">
                    ★ ${show.vote_average.toFixed(1)}
                </span>

                <span class="movie-card__type">
                    SERIES
                </span>

            </div>

            <div class="movie-card__body">

                <h3>
                    ${show.name}
                </h3>

                <p>
                    ${show.first_air_date.slice(0, 4) }
                    <span>·</span>
                    Series
                </p>

                <a
                    href="movie_details.html?id=${show.id}&type=tv&search=${encodeURIComponent(searchInput.value.trim() || searchFromURL || "")}">
                    View story
                    <span>→</span>
                </a>

            </div>

        </article>
    `;

    return seriesHtml;
}

async function getMixedTrending(type) {
    const globalUrl = `https://api.tmdb.org/3/trending/${type}/week`;
    const indianUrl = `https://api.tmdb.org/3/discover/${type}?with_origin_country=IN&sort_by=popularity.desc`;

    try {
        const [globalResponse, indianResponse] = await Promise.all([
            fetch(globalUrl, {
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }),
            fetch(indianUrl, {
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            })
        ]);

        if (!globalResponse.ok || !indianResponse.ok) {
            throw new Error(
                `TMDB HTTP Error: Global Status ${globalResponse.status}, Indian Status ${indianResponse.status}`
            );
        }

        const globalData = await globalResponse.json();
        const indianData = await indianResponse.json();

        const globalResults = globalData.results;
        const indianResults = indianData.results;

        const globalCount = Math.floor(globalResults.length * 0.7);
        const indianCount = Math.floor(globalResults.length * 0.3);

        const selectedGlobal = globalResults.slice(0, globalCount);
        const selectedIndian = indianResults.slice(0, indianCount);

        const mixedResults = [];

        let globalIndex = 0;
        let indianIndex = 0;

        while (
            globalIndex < selectedGlobal.length ||
            indianIndex < selectedIndian.length
        ) {
            if (globalIndex < selectedGlobal.length) {
                mixedResults.push(selectedGlobal[globalIndex]);
                globalIndex++;
            }

            if (indianIndex < selectedIndian.length) {
                mixedResults.push(selectedIndian[indianIndex]);
                indianIndex++;
            }
        }

        return mixedResults;

    } catch (error) {
        console.error(`Failed to fetch trending ${type}:`, error);
        return [];
    }
}

async function trending_Movies_and_series(){
    const [movies, series] = await Promise.all([
        getMixedTrending("movie"),
        getMixedTrending("tv")
    ]);

    const moviesHtml = movies.map((movie) => {
        return movieCard(movie);
    }).join('');
    trendingMoviesGrid.innerHTML = moviesHtml;

    const seriesHtml = series.map((show) => {
        return seriesCard(show);
    }).join('');
    trendingSeriesGrid.innerHTML = seriesHtml;
    
    const featuredMovie = movies[0];
    if (featuredMovie) {
        const featuredMovieURL =
            `movie_details.html?id=${featuredMovie.id}&type=movie`;
        document.querySelector(".js-open-trailer").href = featuredMovieURL;
        document.querySelector(".js-view-details").href = featuredMovieURL;
    }


    scrollWorking(trendingMoviesGrid);
    scrollWorking(trendingSeriesGrid);
}



function scrollWorking(grid) {
    const cards= [...grid.querySelectorAll(".movie-card")];
    cards.forEach((card) => {
        grid.appendChild(card.cloneNode(true));
    });
   
    const firstCard = grid.querySelector(".movie-card");
    const secondCard = grid.querySelectorAll(".movie-card")[1];
    const firstPosition = firstCard.getBoundingClientRect();
    const secondPosition = secondCard.getBoundingClientRect();
    const scrollDistance = secondPosition.left - firstPosition.left;

    let paused = false;
    grid.addEventListener("mouseenter", () => {
        paused = true;
    });
    grid.addEventListener("mouseleave", () => {
        paused = false;
    });

    function autoScroll() {
        if (!paused) {
            grid.scrollLeft += scrollDistance;
            if (grid.scrollLeft >= grid.scrollWidth / 2) {
                grid.scrollLeft = 0;
            }
        }
        setTimeout(autoScroll, 1500);
    }
    setTimeout(autoScroll, 3000);
}


trending_Movies_and_series()
if (searchFromURL) {
    searchInput.value = searchFromURL;
    movieAppWorking(searchFromURL);
}