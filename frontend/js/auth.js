
// ========================================
// MENYIMPAN DATA LOGIN
// ========================================

function saveAuthData(data) {
    localStorage.setItem("token", data.token);
    localStorage.setItem("userRole", data.user.role);
    localStorage.setItem("userData", JSON.stringify(data.user));
}


// ========================================
// PROSES LOGIN
// ========================================

async function handleLogin(event) {
    event.preventDefault();

    const form = event.target;
    const email = form.email.value;
    const password = form.password.value;

    try {
        const result = await apiFetch("/login", {
            method: "POST",
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        // Menyimpan token dan data user.
        saveAuthData(result);

        alert("Login berhasil!");

        // Masuk ke halaman utama.
        window.location.href = "index.html";

    } catch (error) {
        alert(error.message || "Login gagal.");
        console.error(error);
    }
}


// ========================================
// PROSES REGISTER
// ========================================

async function handleRegister(event) {
    event.preventDefault();

    const form = event.target;

    const name = form.name.value;
    const email = form.email.value;
    const password = form.password.value;
    const passwordConfirmation = form.password_confirmation.value;

    try {
        const result = await apiFetch("/register", {
            method: "POST",
            body: JSON.stringify({
                name: name,
                email: email,
                password: password,
                password_confirmation: passwordConfirmation
            })
        });

        // Backend register juga mengembalikan token.
        saveAuthData(result);

        alert("Registrasi berhasil!");

        window.location.href = "index.html";

    } catch (error) {
        if (error.errors) {
            const messages = Object.values(error.errors).flat();
            alert(messages.join("\n"));
        } else {
            alert(error.message || "Registrasi gagal.");
        }

        console.error(error);
    }
}


// ========================================
// PROSES LOGOUT
// ========================================

async function handleLogout() {
    try {
        await apiFetch("/logout", {
            method: "POST"
        });
    } catch (error) {
        console.error("Logout API gagal:", error);
    } finally {
        // Hapus data login dari browser.
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userData");

        window.location.href = "login.html";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("session") === "expired") {
        const message = document.getElementById("sessionMessage");

        if (message) {
            message.textContent =
                "Sesi Anda telah berakhir. Silakan login kembali.";
        }
    }
});
