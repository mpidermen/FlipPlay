document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        // Memastikan token masih valid.
        const result = await apiFetch("/me");

        // Memperbarui identitas pengguna.
        localStorage.setItem(
            "userData",
            JSON.stringify(result.user)
        );
        localStorage.setItem("userRole", result.user.role);

        const creatorMenu = document.getElementById("creatorMenu");
        if (creatorMenu && result.user.role === "creator") {
            creatorMenu.style.display = "inline";
        }

        loadCollection(result.user.id);
        initCollectionDetailModal(result.user.id);

    } catch (error) {
        console.error(error);
    }
});


// ========================================
// SKELETON LOADING
// ========================================

function renderCollectionSkeletons(container, count = 4) {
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
// POSTER DENGAN FALLBACK
// ========================================

function createCollectionPoster(item) {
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
// MENGAMBIL DATA KOLEKSI
// ========================================

async function loadCollection(userId) {
    const collectionList = document.getElementById("collectionList");
    const collectionMessage = document.getElementById("collectionMessage");

    collectionMessage.textContent = "Memuat koleksi...";
    renderCollectionSkeletons(collectionList, 4);

    try {
        const result = await apiFetch(
            `/users/${userId}/collection`
        );

        const media = result.data || [];
        collectionList.innerHTML = "";

        if (media.length === 0) {
            collectionMessage.textContent = "0 film tersimpan";

            const emptyBox = document.createElement("div");
            emptyBox.className = "state-panel";
            emptyBox.innerHTML = `
                <div class="state-icon">
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
                    </svg>
                </div>
                <h3>Koleksi kamu masih kosong</h3>
                <p>Jelajahi katalog FlipPlay dan simpan film atau series favoritmu agar mudah ditemukan kembali.</p>
                <a href="index.html" class="btn-primary">Jelajahi Katalog Film</a>
            `;
            collectionList.appendChild(emptyBox);
            return;
        }

        collectionMessage.textContent =
            `${media.length} film tersimpan`;

        media.forEach(item => {
            const card = document.createElement("article");
            card.className = "media-card";

            const poster = createCollectionPoster(item);
            poster.classList.add("is-clickable");
            poster.setAttribute("role", "button");
            poster.setAttribute("tabindex", "0");
            poster.setAttribute("aria-label", `Lihat detail ${item.title || "film"}`);

            const hint = document.createElement("span");
            hint.className = "poster-hint";
            hint.textContent = "Lihat Detail";
            poster.appendChild(hint);

            poster.addEventListener("click", () => openCollectionDetail(item));
            poster.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openCollectionDetail(item);
                }
            });

            const body = document.createElement("div");
            body.className = "media-card-body";

            const title = document.createElement("h3");
            title.className = "is-clickable";
            title.textContent = item.title;
            title.addEventListener("click", () => openCollectionDetail(item));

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
            description.textContent =
                item.description || "Tidak ada deskripsi.";

            const removeButton = document.createElement("button");
            removeButton.type = "button";
            removeButton.textContent = "Hapus dari Koleksi";
            removeButton.className = "btn-delete";

            removeButton.addEventListener("click", () => {
                removeFromCollection(userId, item.id);
            });

            const actions = document.createElement("div");
            actions.className = "media-actions";
            actions.appendChild(removeButton);

            body.append(title, meta, description, actions);
            card.append(poster, body);

            collectionList.appendChild(card);
        });

    } catch (error) {
        collectionMessage.textContent = "Gagal memuat koleksi";
        collectionList.innerHTML = "";

        const errorBox = document.createElement("div");
        errorBox.className = "state-panel";
        errorBox.innerHTML = `
            <h3>Gagal mengambil koleksi</h3>
            <p>${error.message || "Terjadi kesalahan saat menghubungi server."}</p>
        `;
        collectionList.appendChild(errorBox);

        console.error(error);
    }
}


// ========================================
// MENGHAPUS FILM DARI KOLEKSI
// ========================================

async function removeFromCollection(userId, mediaId) {
    const confirmation = confirm(
        "Hapus film ini dari koleksi?"
    );

    if (!confirmation) {
        return;
    }

    try {
        await apiFetch(
            `/users/${userId}/collection/${mediaId}`,
            {
                method: "DELETE"
            }
        );

        if (typeof showToast === "function") {
            showToast("Film berhasil dihapus dari koleksi.", "success");
        }

        loadCollection(userId);

    } catch (error) {
        if (typeof showToast === "function") {
            showToast(error.message || "Gagal menghapus koleksi.", "error");
        } else {
            alert(error.message || "Gagal menghapus koleksi.");
        }

        console.error(error);
    }
}


// ========================================
// MODAL DETAIL FILM (KOLEKSI)
// ========================================

let activeCollectionDetail = null;

function initCollectionDetailModal(userId) {
    const modal = document.getElementById("mediaDetailModal");
    if (!modal) return;

    const closeBtn = document.getElementById("detailModalClose");
    const dismissBtn = document.getElementById("detailModalDismiss");
    const actionBtn = document.getElementById("detailModalAction");

    if (closeBtn) closeBtn.addEventListener("click", closeCollectionDetail);
    if (dismissBtn) dismissBtn.addEventListener("click", closeCollectionDetail);

    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            closeCollectionDetail();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && modal.classList.contains("is-open")) {
            closeCollectionDetail();
        }
    });

    if (actionBtn) {
        actionBtn.addEventListener("click", async () => {
            if (!activeCollectionDetail) return;
            const id = activeCollectionDetail.id;
            closeCollectionDetail();
            await removeFromCollection(userId, id);
        });
    }
}

function openCollectionDetail(item) {
    const modal = document.getElementById("mediaDetailModal");
    if (!modal) return;

    activeCollectionDetail = item;

    const posterCol = document.getElementById("detailModalPoster");
    const typeEl = document.getElementById("detailModalType");
    const genreEl = document.getElementById("detailModalGenre");
    const yearEl = document.getElementById("detailModalYear");
    const titleEl = document.getElementById("detailModalTitle");
    const descEl = document.getElementById("detailModalDesc");

    if (posterCol) {
        posterCol.innerHTML = "";
        posterCol.appendChild(createCollectionPoster(item));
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

function closeCollectionDetail() {
    const modal = document.getElementById("mediaDetailModal");
    if (!modal) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeCollectionDetail = null;
}
