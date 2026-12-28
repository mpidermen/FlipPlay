let editingMediaId = null;

document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

    try {
        // Memastikan token masih valid melalui backend.
        const result = await apiFetch("/me");
        const user = result.user;

        // Gunakan role dari backend, bukan hanya localStorage.
        if (user.role !== "creator") {
            alert("Akses ditolak. Halaman ini hanya untuk Creator.");
            window.location.href = "index.html";
            return;
        }

        // Memperbarui data user di browser.
        localStorage.setItem("userData", JSON.stringify(user));
        localStorage.setItem("userRole", user.role);

        const mediaForm = document.getElementById("mediaForm");
        mediaForm.addEventListener("submit", handleMediaSubmit);

        document
            .getElementById("cancelEditButton")
            .addEventListener("click", resetMediaForm);

        // Preview thumbnail langsung saat memilih file baru
        const fileInput = mediaForm.elements["thumbnail"];
        if (fileInput) {
            fileInput.addEventListener("change", () => {
                const file = fileInput.files && fileInput.files[0];
                if (file) {
                    const previewUrl = URL.createObjectURL(file);
                    renderThumbnailPreview(previewUrl, "Preview thumbnail baru", file.name);
                }
            });
        }

        loadCreatorMedia();

    } catch (error) {
        if (error.status === 403) {
            alert("Anda tidak memiliki izin untuk membuka Creator Studio.");
            window.location.href = "index.html";
        } else {
            console.error(error);
        }
    }
});


// ========================================
// HELPER PREVIEW THUMBNAIL
// ========================================

function renderThumbnailPreview(src, heading, subtext = "") {
    const currentThumbnail = document.getElementById("currentThumbnail");
    if (!currentThumbnail) return;

    currentThumbnail.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "thumbnail-preview-wrap";

    const image = document.createElement("img");
    image.src = src;
    image.alt = heading;

    const info = document.createElement("div");
    info.className = "thumbnail-preview-label";
    const strong = document.createElement("strong");
    strong.textContent = heading;
    info.appendChild(strong);
    if (subtext) {
        const span = document.createElement("span");
        span.textContent = subtext;
        info.appendChild(span);
    }

    wrap.append(image, info);
    currentThumbnail.appendChild(wrap);
}


// ========================================
// POSTER DENGAN FALLBACK
// ========================================

function createCreatorPoster(item) {
    const wrap = document.createElement("div");
    wrap.className = "poster-wrap";

    const badge = document.createElement("span");
    badge.className = "poster-badge";
    badge.textContent = (item.type || "movie").toUpperCase();

    const makeFallback = () => {
        const fallback = document.createElement("div");
        fallback.className = "poster-fallback";
        fallback.innerHTML = `
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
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
// MENGAMBIL DAFTAR FILM
// ========================================

async function loadCreatorMedia() {
    const mediaList = document.getElementById("creatorMediaList");
    const listMessage = document.getElementById("listMessage");

    listMessage.textContent = "Memuat data film...";
    mediaList.innerHTML = "";

    for (let i = 0; i < 4; i++) {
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
        mediaList.appendChild(skel);
    }

    try {
        const result = await apiFetch("/media");

        // Laravel Resource Collection mengembalikan data di dalam property data.
        const media = result.data || [];
        mediaList.innerHTML = "";

        listMessage.textContent = media.length
            ? `${media.length} judul tersedia`
            : "Belum ada film";

        if (media.length === 0) {
            const emptyBox = document.createElement("div");
            emptyBox.className = "state-panel";
            emptyBox.innerHTML = `
                <h3>Belum ada film di katalog</h3>
                <p>Gunakan formulir di samping untuk menambahkan film atau series pertamamu.</p>
            `;
            mediaList.appendChild(emptyBox);
            return;
        }

        media.forEach(item => {
            const card = document.createElement("article");
            card.className = "media-card";

            const poster = createCreatorPoster(item);

            const body = document.createElement("div");
            body.className = "media-card-body";

            const title = document.createElement("h3");
            title.textContent = item.title;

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

            const actions = document.createElement("div");
            actions.className = "media-actions";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "Edit";
            editButton.className = "btn-edit is-blue";
            editButton.addEventListener("click", () => {
                editMedia(item);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Hapus";
            deleteButton.className = "btn-delete";
            deleteButton.addEventListener("click", () => {
                deleteMedia(item.id);
            });

            actions.append(editButton, deleteButton);
            body.append(title, meta, description, actions);
            card.append(poster, body);
            mediaList.appendChild(card);
        });

    } catch (error) {
        listMessage.textContent = "Gagal memuat data";
        mediaList.innerHTML = "";
        const errorBox = document.createElement("div");
        errorBox.className = "state-panel";
        errorBox.innerHTML = `
            <h3>Gagal mengambil data film</h3>
            <p>${error.message || "Terjadi kesalahan saat menghubungi server."}</p>
        `;
        mediaList.appendChild(errorBox);

        console.error(error);
    }
}


// ========================================
// TAMBAH DAN EDIT FILM
// ========================================

async function handleMediaSubmit(event) {
    event.preventDefault();

    const form = event.target;
    const submitButton = document.getElementById("submitButton");
    const formMessage = document.getElementById("formMessage");

    const formData = new FormData(form);

    // Jika sedang edit, gunakan method spoofing PUT.
    if (editingMediaId !== null) {
        formData.append("_method", "PUT");
    }

    submitButton.disabled = true;
    submitButton.textContent = "Menyimpan...";
    formMessage.className = "form-message";
    formMessage.textContent = "";

    try {
        if (editingMediaId === null) {
            // CREATE
            await apiFetch("/media", {
                method: "POST",
                body: formData
            });

            resetMediaForm();
            formMessage.className = "form-message is-success";
            formMessage.textContent = "Film berhasil ditambahkan ke katalog!";
            if (typeof showToast === "function") {
                showToast("Film berhasil ditambahkan!", "success");
            }

        } else {
            // UPDATE
            await apiFetch(`/media/${editingMediaId}`, {
                method: "POST",
                body: formData
            });

            resetMediaForm();
            formMessage.className = "form-message is-success";
            formMessage.textContent = "Film berhasil diperbarui!";
            if (typeof showToast === "function") {
                showToast("Film berhasil diperbarui!", "success");
            }
        }

        loadCreatorMedia();

    } catch (error) {
        formMessage.className = "form-message";
        if (error.errors && Object.keys(error.errors).length > 0) {
            const messages = Object.values(error.errors).flat();
            formMessage.textContent = messages.join(" ");
        } else {
            formMessage.textContent =
                error.message || "Gagal menyimpan film.";
        }

        if (typeof showToast === "function") {
            showToast(error.message || "Gagal menyimpan film.", "error");
        }

        console.error(error);

    } finally {
        submitButton.disabled = false;
        submitButton.textContent =
            editingMediaId === null ? "Simpan Film" : "Update Film";
    }
}


// ========================================
// MEMASUKKAN DATA KE FORM EDIT
// ========================================

function editMedia(item) {
    editingMediaId = item.id;

    const form = document.getElementById("mediaForm");

    form.elements["title"].value = item.title;
    form.elements["type"].value = item.type;
    form.elements["genre"].value = item.genre;
    form.elements["release_year"].value = item.release_year;
    form.elements["description"].value = item.description || "";

    document.getElementById("formTitle").textContent = "Edit Film";
    document.getElementById("submitButton").textContent = "Update Film";
    document.getElementById("cancelEditButton").style.display = "inline-flex";

    const formMessage = document.getElementById("formMessage");
    formMessage.className = "form-message is-info";
    formMessage.textContent = `Mode edit aktif untuk "${item.title}".`;

    const currentThumbnail = document.getElementById("currentThumbnail");
    currentThumbnail.innerHTML = "";

    if (item.thumbnail_url) {
        renderThumbnailPreview(
            item.thumbnail_url,
            "Thumbnail saat ini",
            "Pilih file baru jika ingin mengganti poster."
        );
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// ========================================
// RESET FORM
// ========================================

function resetMediaForm() {
    editingMediaId = null;

    document.getElementById("mediaForm").reset();
    document.getElementById("formTitle").textContent = "Tambah Film Baru";
    document.getElementById("submitButton").textContent = "Simpan Film";
    document.getElementById("cancelEditButton").style.display = "none";
    document.getElementById("currentThumbnail").innerHTML = "";

    const formMessage = document.getElementById("formMessage");
    formMessage.className = "form-message";
    formMessage.textContent = "";
}


// ========================================
// HAPUS FILM
// ========================================

async function deleteMedia(id) {
    const confirmation = confirm(
        "Apakah kamu yakin ingin menghapus film ini?"
    );

    if (!confirmation) {
        return;
    }

    try {
        await apiFetch(`/media/${id}`, {
            method: "DELETE"
        });

        if (editingMediaId === id) {
            resetMediaForm();
        }

        if (typeof showToast === "function") {
            showToast("Film berhasil dihapus!", "success");
        }

        loadCreatorMedia();

    } catch (error) {
        if (typeof showToast === "function") {
            showToast(error.message || "Gagal menghapus film.", "error");
        } else {
            alert(error.message || "Gagal menghapus film.");
        }
        console.error(error);
    }
}
