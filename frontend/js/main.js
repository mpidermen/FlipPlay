
document.addEventListener("DOMContentLoaded", async () => {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return;
    }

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
// MEMERIKSA STATUS LOGIN
// ========================================

function checkLogin() {
    const token = localStorage.getItem("token");

    if (!token) {
        window.location.href = "login.html";
        return false;
    }

    return true;
}



// ========================================
// MENAMPILKAN INFORMASI USER
// ========================================

function displayUserInfo() {
    const userData = JSON.parse(
        localStorage.getItem("userData") || "null"
    );

    const userInfo = document.getElementById("userInfo");

    if (userData) {
        userInfo.textContent =
            `Halo, ${userData.name} (${userData.role})`;
    }
}


// ========================================
// MENAMPILKAN MENU CREATOR
// ========================================

function displayCreatorMenu() {
    const role = localStorage.getItem("userRole");

    const creatorMenu = document.getElementById("creatorMenu");

    if (role === "creator") {
        creatorMenu.style.display = "inline";
    }
}


// ========================================
// MENGAMBIL DATA FILM DARI API
// ========================================


async function loadMedia() {
    const mediaList = document.getElementById("mediaList");

    mediaList.textContent = "Memuat daftar film...";

    try {
        const result = await apiFetch("/media");

        mediaList.innerHTML = "";

        const media = result.data || [];

        if (media.length === 0) {
            mediaList.textContent = "Belum ada film.";
            return;
        }

        media.forEach(item => {
            const card = document.createElement("div");
            card.className = "media-card";

            // Menampilkan thumbnail.
            if (item.thumbnail_url) {
                const image = document.createElement("img");
                image.src = item.thumbnail_url;
                image.alt = item.title || "Thumbnail film";
                card.appendChild(image);
            }

            // Menampilkan judul.
            const title = document.createElement("h3");
            title.textContent = item.title || "Tanpa judul";

            // Menampilkan informasi film.
            const details = document.createElement("p");
            details.textContent =
                `${item.type} | ${item.genre} | ${item.release_year}`;

            // Menampilkan deskripsi.
            const description = document.createElement("p");
            description.textContent =
                item.description || "Tidak ada deskripsi.";

            // Tombol simpan koleksi.
            const saveButton = document.createElement("button");
            saveButton.textContent = "Simpan ke Koleksi";
            saveButton.className = "btn-edit";

            saveButton.addEventListener("click", () => {
                addToCollection(item.id);
            });

            const actions = document.createElement("div");
            actions.className = "media-actions";
            actions.appendChild(saveButton);

            // Menggabungkan seluruh elemen ke kartu.
            card.append(title, details, description, actions);

            // Memasukkan kartu ke halaman.
            mediaList.appendChild(card);
        });

    } catch (error) {
        mediaList.textContent =
            error.message || "Gagal mengambil daftar film.";

        console.error(error);
    }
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

        alert("Film berhasil ditambahkan ke koleksi!");

    } catch (error) {
        if (error.status === 409) {
            alert("Film ini sudah ada di koleksi kamu.");
        } else {
            alert(error.message || "Gagal menambahkan film.");
        }

        console.error(error);
    }
}

