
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

        loadCollection(result.user.id);

    } catch (error) {
        console.error(error);
    }
});


// ========================================
// MENGAMBIL DATA KOLEKSI
// ========================================

async function loadCollection(userId) {
    const collectionList =
        document.getElementById("collectionList");

    const collectionMessage =
        document.getElementById("collectionMessage");

    collectionMessage.textContent = "Memuat koleksi...";
    collectionList.innerHTML = "";

    try {
        const result = await apiFetch(
            `/users/${userId}/collection`
        );

        const media = result.data || [];

        if (media.length === 0) {
            collectionMessage.textContent =
                "Koleksi kamu masih kosong.";

            return;
        }

        collectionMessage.textContent =
            `Ada ${media.length} film di koleksi kamu.`;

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

            const removeButton = document.createElement("button");
            removeButton.textContent = "Hapus dari Koleksi";
            removeButton.className = "btn-delete";

            removeButton.addEventListener("click", () => {
                removeFromCollection(userId, item.id);
            });

            const actions = document.createElement("div");
            actions.className = "media-actions";
            actions.appendChild(removeButton);

            card.append(title, details, description, actions);

            collectionList.appendChild(card);
        });

    } catch (error) {
        collectionMessage.textContent =
            error.message || "Gagal mengambil koleksi.";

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

        alert("Film berhasil dihapus dari koleksi.");

        loadCollection(userId);

    } catch (error) {
        alert(error.message || "Gagal menghapus koleksi.");

        console.error(error);
    }
}
