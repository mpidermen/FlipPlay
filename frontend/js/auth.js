// ========================================
// TOAST NOTIFICATION HELPER (UI ONLY)
// ========================================

function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast is-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("is-out");
        setTimeout(() => toast.remove(), 240);
    }, 3200);
}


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
    const submitBtn = form.querySelector('button[type="submit"]');
    const messageEl = document.getElementById("sessionMessage");

    if (messageEl) {
        messageEl.className = "form-message";
        messageEl.textContent = "";
    }

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Memproses...";
    }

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

        if (messageEl) {
            messageEl.className = "form-message is-success";
            messageEl.textContent = "Login berhasil! Mengalihkan ke beranda...";
        }

        showToast("Login berhasil!", "success");

        // Masuk ke halaman utama.
        window.location.href = "index.html";

    } catch (error) {
        const errorText = error.message || "Login gagal. Periksa kembali email dan password.";

        if (messageEl) {
            messageEl.className = "form-message";
            messageEl.textContent = errorText;
        } else {
            alert(errorText);
        }

        console.error(error);
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Masuk ke FlipPlay";
        }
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
    const submitBtn = form.querySelector('button[type="submit"]');
    const messageEl = document.getElementById("authMessage");

    if (messageEl) {
        messageEl.className = "form-message";
        messageEl.textContent = "";
    }

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Mendaftarkan...";
    }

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

        if (messageEl) {
            messageEl.className = "form-message is-success";
            messageEl.textContent = "Registrasi berhasil! Mengalihkan ke beranda...";
        }

        showToast("Registrasi berhasil!", "success");

        window.location.href = "index.html";

    } catch (error) {
        let errorText = error.message || "Registrasi gagal.";

        if (error.errors && Object.keys(error.errors).length > 0) {
            const messages = Object.values(error.errors).flat();
            errorText = messages.join(" ");
        }

        if (messageEl) {
            messageEl.className = "form-message";
            messageEl.textContent = errorText;
        } else {
            alert(errorText);
        }

        console.error(error);
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Daftar Sekarang";
        }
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
            message.className = "form-message is-info";
            message.textContent =
                "Sesi Anda telah berakhir. Silakan login kembali.";
        }
    }
});
