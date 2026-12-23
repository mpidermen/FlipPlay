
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

        document
            .getElementById("mediaForm")
            .addEventListener("submit", handleMediaSubmit);

        document
            .getElementById("cancelEditButton")
            .addEventListener("click", resetMediaForm);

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
// MENGAMBIL DAFTAR FILM
// ========================================

async function loadCreatorMedia() {
    const mediaList = document.getElementById("creatorMediaList");
    const listMessage = document.getElementById("listMessage");

    listMessage.textContent = "Memuat data film...";
    mediaList.innerHTML = "";

    try {
        const result = await apiFetch("/media");

        // Laravel Resource Collection mengembalikan data di dalam property data.
        const media = result.data || [];

        listMessage.textContent = media.length
            ? `Ditemukan ${media.length} film.`
            : "Belum ada film yang tersedia.";

        media.forEach(item => {
            const card = document.createElement("div");
            card.className = "media-card";

            if (item.thumbnail_url) {
                const image = document.createElement("img");
                image.src = item.thumbnail_url;
                image.alt = item.title;
                card.appendChild(image);
            }

            const title = document.createElement("h3");
            title.textContent = item.title;

            const details = document.createElement("p");
            details.textContent =
                `${item.type} | ${item.genre} | ${item.release_year}`;

            const description = document.createElement("p");
            description.textContent =
                item.description || "Tidak ada deskripsi.";

            const actions = document.createElement("div");
            actions.className = "media-actions";

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "btn-edit";
            editButton.addEventListener("click", () => {
                editMedia(item);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Hapus";
            deleteButton.className = "btn-delete";
            deleteButton.addEventListener("click", () => {
                deleteMedia(item.id);
            });

            actions.append(editButton, deleteButton);
            card.append(title, details, description, actions);
            mediaList.appendChild(card);
        });

    } catch (error) {
        listMessage.textContent =
            error.message || "Gagal mengambil data film.";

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
    formMessage.textContent = "";

    try {
        let result;

        if (editingMediaId === null) {
            // CREATE
            result = await apiFetch("/media", {
                method: "POST",
                body: formData
            });

            alert("Film berhasil ditambahkan!");

        } else {
            // UPDATE
            result = await apiFetch(`/media/${editingMediaId}`, {
                method: "POST",
                body: formData
            });

            alert("Film berhasil diperbarui!");
        }

        resetMediaForm();
        loadCreatorMedia();

    } catch (error) {
        if (error.errors) {
            const messages = Object.values(error.errors).flat();
            formMessage.textContent = messages.join(" ");
        } else {
            formMessage.textContent =
                error.message || "Gagal menyimpan film.";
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

    document.getElementById("formTitle").textContent =
        "Edit Film";

    document.getElementById("submitButton").textContent =
        "Update Film";

    document.getElementById("cancelEditButton").style.display =
        "inline-block";

    const currentThumbnail =
        document.getElementById("currentThumbnail");

    currentThumbnail.innerHTML = "";

    if (item.thumbnail_url) {
        const image = document.createElement("img");
        image.src = item.thumbnail_url;
        image.alt = "Thumbnail saat ini";
        image.style.width = "120px";
        image.style.marginTop = "10px";

        currentThumbnail.appendChild(image);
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

    document.getElementById("formTitle").textContent =
        "Tambah Film Baru";

    document.getElementById("submitButton").textContent =
        "Simpan Film";

    document.getElementById("cancelEditButton").style.display =
        "none";

    document.getElementById("currentThumbnail").innerHTML = "";
    document.getElementById("formMessage").textContent = "";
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

        alert("Film berhasil dihapus!");

        loadCreatorMedia();

    } catch (error) {
        alert(error.message || "Gagal menghapus film.");
        console.error(error);
    }
}
