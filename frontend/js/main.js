let allMediaCache = [];
let activeFilter = "all";
let searchQuery = "";

document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    initCatalogControls();
    initDetailModal();

    try {
        // Memvalidasi token dan mengambil data user dari backend.
        const result = await apiFetch("/me");

        localStorage.setItem(
            "userData",
            JSON.stringify(result.user)
        );

        localStorage.setItem("userRole", result.user.role);

        displayUserInfo();
        displayCreatorMenu();
        loadMedia();

    } catch (error) {
        console.error(error);
    }
});


// ========================================
// KONTROL PENCARIAN & FILTER (CLIENT-SIDE)
// ========================================

function initCatalogControls() {
    const searchInput = document.getElementById("catalogSearch");
    if (searchInput) {
        searchInput.addEventListener("input", (event) => {
            searchQuery = event.target.value.trim().toLowerCase();
            renderFilteredMedia();
        });
    }

    const filterChips = document.getElementById("filterChips");
    if (filterChips) {
        filterChips.addEventListener("click", (event) => {
            const button = event.target.closest(".chip");
            if (!button) return;

            filterChips.querySelectorAll(".chip").forEach(chip => {
                chip.classList.remove("active");
            });
            button.classList.add("active");
            activeFilter = button.dataset.filter || "all";
            renderFilteredMedia();
        });
    }
}


// ========================================
// MENAMPILKAN INFORMASI USER
// ========================================

function displayUserInfo() {
    const userData = JSON.parse(
        localStorage.getItem("userData") || "null"
    );

    const userInfo = document.getElementById("userInfo");

    if (userData && userInfo) {
        const roleLabel = userData.role === "creator" ? "Creator" : "Member";
        userInfo.textContent = `Halo, ${userData.name} • ${roleLabel}`;
    }
}


// ========================================
// MENAMPILKAN MENU CREATOR
// ========================================

function displayCreatorMenu() {
    const role = localStorage.getItem("userRole");
    const creatorMenu = document.getElementById("creatorMenu");

    if (creatorMenu && role === "creator") {
        creatorMenu.style.display = "inline";
    }
}


// ========================================
// RENDER SKELETON LOADING
// ========================================

function renderMediaSkeletons(container, count = 8) {
    container.innerHTML = "";
    for (let i = 0; i < count; i++) {
        const skel = document.createElement("div");
        skel.className = "skeleton-card";
        skel.innerHTML = `
            <div class="skeleton-poster"></div>
            <div class="skeleton-body">
                <div class="skeleton-line"></div>
                <div class="skeleton-line short"></div>
                <div class="skeleton-line btn"></div>
            </div>
        `;
        container.appendChild(skel);
    }
}


// ========================================
// MEMBUAT ELEMEN POSTER DENGAN FALLBACK
// ========================================

function createPosterElement(item) {
    const wrap = document.createElement("div");
    wrap.className = "poster-wrap";

    const badge = document.createElement("span");
    badge.className = "poster-badge";
    badge.textContent = (item.type || "movie").toUpperCase();

    const makeFallback = () => {
        const fallback = document.createElement("div");
        fallback.className = "poster-fallback";
        fallback.innerHTML = `
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"></rect>
                <line x1="7" y1="2" x2="7" y2="22"></line>
                <line x1="17" y1="2" x2="17" y2="22"></line>
                <line x1="2" y1="12" x2="22" y2="12"></line>
            </svg>
        `;
        const label = document.createElement("span");
        label.textContent = item.title || "FlipPlay";
        fallback.appendChild(label);
        return fallback;
    };

    if (item.thumbnail_url) {
        const image = document.createElement("img");
        image.src = item.thumbnail_url;
        image.alt = item.title || "Poster film";
        image.loading = "lazy";
        image.addEventListener("error", () => {
            image.replaceWith(makeFallback());
        });
        wrap.appendChild(image);
    } else {
        wrap.appendChild(makeFallback());
    }

    const overlay = document.createElement("div");
    overlay.className = "poster-overlay";
    wrap.append(overlay, badge);

    return wrap;
}


// ========================================
// MEMPERBARUI STATISTIK & CHIP GENRE
// ========================================

function updateHeroStats(media) {
    const totalEl = document.getElementById("statTotalMedia");
    const genresEl = document.getElementById("statTotalGenres");
    const moviesEl = document.getElementById("statTotalMovies");
    const seriesEl = document.getElementById("statTotalSeries");

    const genres = new Set(
        media.map(item => (item.genre || "").trim().toLowerCase()).filter(Boolean)
    );
    const movies = media.filter(item => item.type === "movie").length;
    const series = media.filter(item => item.type === "series").length;

    if (totalEl) totalEl.textContent = media.length;
    if (genresEl) genresEl.textContent = genres.size;
    if (moviesEl) moviesEl.textContent = movies;
    if (seriesEl) seriesEl.textContent = series;

    // Tambahkan chip genre dinamis dari data API
    const filterChips = document.getElementById("filterChips");
    if (filterChips) {
        const existingDynamic = filterChips.querySelectorAll(".chip[data-dynamic='1']");
        existingDynamic.forEach(el => el.remove());

        const genreLabels = [];
        const seen = new Set();
        media.forEach(item => {
            const raw = (item.genre || "").trim();
            const key = raw.toLowerCase();
            if (raw && !seen.has(key)) {
                seen.add(key);
                genreLabels.push(raw);
            }
        });

        genreLabels.sort().slice(0, 7).forEach(genre => {
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = "chip";
            chip.dataset.filter = `genre:${genre.toLowerCase()}`;
            chip.dataset.dynamic = "1";
            chip.textContent = genre;
            if (activeFilter === chip.dataset.filter) {
                chip.classList.add("active");
            }
            filterChips.appendChild(chip);
        });
    }
}


// ========================================
// MENGAMBIL DATA FILM DARI API
// ========================================

async function loadMedia() {
    const mediaList = document.getElementById("mediaList");
    const catalogCount = document.getElementById("catalogCount");

    if (catalogCount) {
        catalogCount.textContent = "Memuat daftar film...";
    }

    renderMediaSkeletons(mediaList, 8);

    try {
        const result = await apiFetch("/media");
        allMediaCache = result.data || [];

        updateHeroStats(allMediaCache);
        renderFilteredMedia();

    } catch (error) {
        if (catalogCount) {
            catalogCount.textContent = "Gagal memuat katalog.";
        }

        mediaList.innerHTML = "";
        const errorBox = document.createElement("div");
        errorBox.className = "state-panel";
        errorBox.innerHTML = `
            <div class="state-icon">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
            </div>
            <h3>Gagal mengambil daftar film</h3>
            <p>${error.message || "Pastikan server backend Laravel sedang berjalan."}</p>
        `;
        const retryBtn = document.createElement("button");
        retryBtn.type = "button";
        retryBtn.className = "btn-primary";
        retryBtn.textContent = "Coba Lagi";
        retryBtn.addEventListener("click", loadMedia);
        errorBox.appendChild(retryBtn);
        mediaList.appendChild(errorBox);

        console.error(error);
    }
}


// ========================================
// MENAMPILKAN KARTU FILM SESUAI FILTER
// ========================================

function renderFilteredMedia() {
    const mediaList = document.getElementById("mediaList");
    const catalogCount = document.getElementById("catalogCount");

    const filtered = allMediaCache.filter(item => {
        const matchesFilter =
            activeFilter === "all" ||
            item.type === activeFilter ||
            (activeFilter.startsWith("genre:") &&
                (item.genre || "").trim().toLowerCase() === activeFilter.slice(6));

        if (!matchesFilter) return false;

        if (!searchQuery) return true;

        const haystack = `${item.title || ""} ${item.genre || ""} ${item.release_year || ""} ${item.description || ""}`.toLowerCase();
        return haystack.includes(searchQuery);
    });

    mediaList.innerHTML = "";

    if (catalogCount) {
        catalogCount.textContent = filtered.length === allMediaCache.length
            ? `Menampilkan ${filtered.length} judul dari katalog FlipPlay`
            : `Menampilkan ${filtered.length} dari ${allMediaCache.length} judul`;
    }

    if (filtered.length === 0) {
        const emptyBox = document.createElement("div");
        emptyBox.className = "state-panel";
        emptyBox.innerHTML = `
            <div class="state-icon">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"></rect>
                    <line x1="7" y1="2" x2="7" y2="22"></line>
                    <line x1="17" y1="2" x2="17" y2="22"></line>
                    <line x1="2" y1="12" x2="22" y2="12"></line>
                </svg>
            </div>
            <h3>${allMediaCache.length === 0 ? "Belum ada film di katalog" : "Tidak ada hasil yang cocok"}</h3>
            <p>${allMediaCache.length === 0 ? "Film yang ditambahkan melalui Creator Studio akan muncul di sini." : "Coba kata kunci atau kategori genre lain."}</p>
        `;
        mediaList.appendChild(emptyBox);
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement("article");
        card.className = "media-card";

        const poster = createPosterElement(item);
        poster.classList.add("is-clickable");
        poster.setAttribute("role", "button");
        poster.setAttribute("tabindex", "0");
        poster.setAttribute("aria-label", `Lihat detail ${item.title || "film"}`);

        const hint = document.createElement("span");
        hint.className = "poster-hint";
        hint.textContent = "Lihat Detail";
        poster.appendChild(hint);

        poster.addEventListener("click", () => openMediaDetail(item));
        poster.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openMediaDetail(item);
            }
        });

        const body = document.createElement("div");
        body.className = "media-card-body";

        const title = document.createElement("h3");
        title.className = "is-clickable";
        title.textContent = item.title || "Tanpa judul";
        title.addEventListener("click", () => openMediaDetail(item));

        const meta = document.createElement("div");
        meta.className = "media-meta";
        const genreSpan = document.createElement("span");
        genreSpan.textContent = item.genre || "Umum";
        const dotSpan = document.createElement("span");
        dotSpan.className = "dot";
        dotSpan.textContent = "•";
        const yearSpan = document.createElement("span");
        yearSpan.className = "year";
        yearSpan.textContent = item.release_year || "—";
        meta.append(genreSpan, dotSpan, yearSpan);

        const description = document.createElement("p");
        description.className = "media-desc";
        description.textContent = item.description || "Tidak ada deskripsi.";

        const saveButton = document.createElement("button");
        saveButton.type = "button";
        saveButton.textContent = "+ Simpan Koleksi";
        saveButton.className = "btn-edit";

        saveButton.addEventListener("click", () => {
            addToCollection(item.id);
        });

        const actions = document.createElement("div");
        actions.className = "media-actions";
        actions.appendChild(saveButton);

        body.append(title, meta, description, actions);
        card.append(poster, body);
        mediaList.appendChild(card);
    });
}


// ========================================
// MENAMBAHKAN FILM KE KOLEKSI
// ========================================

async function addToCollection(mediaId) {
    const userData = JSON.parse(
        localStorage.getItem("userData") || "null"
    );

    if (!userData) {
        alert("Data pengguna tidak ditemukan. Silakan login kembali.");
        window.location.href = "login.html";
        return;
    }

    try {
        await apiFetch(
            `/users/${userData.id}/collection/${mediaId}`,
            {
                method: "POST"
            }
        );

        showToast("Film berhasil ditambahkan ke koleksi!", "success");

    } catch (error) {
        if (error.status === 409) {
            showToast("Film ini sudah ada di koleksi kamu.", "warning");
        } else {
            showToast(error.message || "Gagal menambahkan film.", "error");
        }

        console.error(error);
    }
}


// ========================================
// MODAL DETAIL FILM
// ========================================

let activeDetailItem = null;

function initDetailModal() {
    const modal = document.getElementById("mediaDetailModal");
    if (!modal) return;

    const closeBtn = document.getElementById("detailModalClose");
    const dismissBtn = document.getElementById("detailModalDismiss");
    const actionBtn = document.getElementById("detailModalAction");

    if (closeBtn) closeBtn.addEventListener("click", closeMediaDetail);
    if (dismissBtn) dismissBtn.addEventListener("click", closeMediaDetail);

    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            closeMediaDetail();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && modal.classList.contains("is-open")) {
            closeMediaDetail();
        }
    });

    if (actionBtn) {
        actionBtn.addEventListener("click", () => {
            if (activeDetailItem) {
                addToCollection(activeDetailItem.id);
            }
        });
    }
}

function openMediaDetail(item) {
    const modal = document.getElementById("mediaDetailModal");
    if (!modal) return;

    activeDetailItem = item;

    const posterCol = document.getElementById("detailModalPoster");
    const typeEl = document.getElementById("detailModalType");
    const genreEl = document.getElementById("detailModalGenre");
    const yearEl = document.getElementById("detailModalYear");
    const titleEl = document.getElementById("detailModalTitle");
    const descEl = document.getElementById("detailModalDesc");

    if (posterCol) {
        posterCol.innerHTML = "";
        posterCol.appendChild(createPosterElement(item));
    }
    if (typeEl) typeEl.textContent = (item.type || "movie").toUpperCase();
    if (genreEl) genreEl.textContent = item.genre || "Umum";
    if (yearEl) yearEl.textContent = item.release_year || "—";
    if (titleEl) titleEl.textContent = item.title || "Tanpa judul";
    if (descEl) {
        descEl.textContent = item.description || "Belum ada deskripsi untuk judul ini.";
    }

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function closeMediaDetail() {
    const modal = document.getElementById("mediaDetailModal");
    if (!modal) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeDetailItem = null;
}
