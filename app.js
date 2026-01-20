(function () {
    /* ---------------- ELEMENTS ---------------- */
    const searchInput = document.getElementById('search');
    const searchResults = document.getElementById('searchResults');
    const genreSelect = document.getElementById('genre');
    const randomBtn = document.getElementById('randomBtn');
    const btnText = document.getElementById('btnText');
    const showDisplay = document.getElementById('showDisplay');

    let searchTimeout = null;
    let lastSearchResults = [];

    /* ---------------- UTIL ---------------- */
    function stripHTML(html) {
        if (!html) return 'No summary available.';
        const div = document.createElement('div');
        div.innerHTML = html;
        return div.textContent || div.innerText || '';
    }

    /* ---------------- SEARCH ---------------- */
    searchInput.addEventListener('input', function (e) {
        const query = e.target.value.trim();
        clearTimeout(searchTimeout);

        if (!query) {
            searchResults.classList.add('hidden');
            return;
        }

        searchTimeout = setTimeout(() => searchShows(query), 300);
    });

    function searchShows(query) {
        fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`)
            .then(res => res.json())
            .then(results => {
                lastSearchResults = results.slice(0, 5);
                renderSearchResults(lastSearchResults);
            })
            .catch(err => console.error('Search error:', err));
    }

    function renderSearchResults(results) {
        if (!results || results.length === 0) {
            searchResults.classList.add('hidden');
            return;
        }

        searchResults.innerHTML = results.map((r, i) => {
            const show = r.show;
            const img = show.image?.medium
                ? `<img src="${show.image.medium}" class="search-result-img">`
                : `<div style="width:50px;height:70px;background:#ccc;border-radius:5px;"></div>`;

            const genres = show.genres?.length
                ? show.genres.join(', ')
                : 'No genre';

            return `
                <div class="search-result-item" data-idx="${i}">
                    ${img}
                    <div class="search-result-info">
                        <div class="search-result-title">${show.name}</div>
                        <div class="search-result-genres">${genres}</div>
                    </div>
                </div>
            `;
        }).join('');

        searchResults.classList.remove('hidden');
    }

    searchResults.addEventListener('click', function (e) {
        const item = e.target.closest('.search-result-item');
        if (!item) return;

        const show = lastSearchResults[item.dataset.idx].show;
        displayShow(show);
        searchInput.value = '';
        searchResults.classList.add('hidden');
    });

    /* ---------------- RANDOM ---------------- */
    randomBtn.addEventListener('click', getRandomShow);

    function getRandomShow() {
        randomBtn.disabled = true;
        btnText.innerHTML = '<span class="spinner">⟳</span> Finding a show...';
        searchResults.classList.add('hidden');

        fetchRandomPage()
            .then(shows => filterByGenre(shows))
            .then(filtered => {
                if (!filtered || filtered.length === 0) {
                    showDisplay.innerHTML =
                        '<div class="empty-state">😕 No shows found for this genre.</div>';
                    return;
                }

                const randomShow =
                    filtered[Math.floor(Math.random() * filtered.length)];
                displayShow(randomShow);
            })
            .catch(err => {
                console.error('Random error:', err);
                showDisplay.innerHTML =
                    '<div class="empty-state">❌ Error loading show.</div>';
            })
            .finally(() => {
                randomBtn.disabled = false;
                btnText.textContent = '🎲 Get Random Recommendation';
            });
    }

    function fetchRandomPage() {
        const page = Math.floor(Math.random() * 50);
        return fetch(`https://api.tvmaze.com/shows?page=${page}`)
            .then(res => res.json());
    }

    function filterByGenre(shows) {
        const genre = genreSelect.value;
        if (genre === 'all') return shows;

        return shows.filter(show =>
            show.genres && show.genres.includes(genre)
        );
    }

    /* ---------------- DISPLAY ---------------- */
    function displayShow(show) {
        if (!show) return;

        const imageHTML = show.image?.original
            ? `<img src="${show.image.original}" alt="${show.name}" class="show-image">`
            : `<div class="show-image" style="background:#333;height:450px;"></div>`;

        const genresHTML = show.genres?.length
            ? show.genres.map(g => `<span class="genre-tag">${g}</span>`).join('')
            : '<span class="genre-tag">Unknown</span>';

        const ratingHTML = show.rating?.average
            ? `<div class="meta-item rating">⭐ ${show.rating.average}/10</div>`
            : `<div class="meta-item rating">⭐ N/A</div>`;

        const yearHTML = show.premiered
            ? `<div class="meta-item">📅 ${new Date(show.premiered).getFullYear()}</div>`
            : '';

        const statusHTML = show.status
            ? `<div class="meta-item status">${show.status}</div>`
            : '';

        const networkHTML =
            show.network?.name || show.webChannel?.name
                ? `<p class="show-network"><strong>Network:</strong> ${
                      show.network?.name || show.webChannel?.name
                  }</p>`
                : '';

        const officialSiteHTML = show.officialSite
            ? `<a href="${show.officialSite}" target="_blank"
                rel="noopener noreferrer" class="official-link">
                Visit Official Site →
               </a>`
            : '';

        const summaryHTML = stripHTML(show.summary);

        showDisplay.innerHTML = `
            <div class="show-card">
                ${imageHTML}
                <div class="show-content">
                    <h2 class="show-title">${show.name}</h2>

                    <div class="genres">
                        ${genresHTML}
                    </div>

                    <div class="show-meta">
                        ${ratingHTML}
                        ${yearHTML}
                        ${statusHTML}
                    </div>

                    <p class="show-summary">
                        ${summaryHTML}
                    </p>

                    ${networkHTML}
                    ${officialSiteHTML}
                </div>
            </div>
        `;
    }

    /* ---------------- INIT ---------------- */
    showDisplay.innerHTML =
        '<div class="empty-state">Click the button above to discover your next favorite show! 📺</div>';
})();
