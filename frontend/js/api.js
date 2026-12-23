
async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const headers = {
        Accept: "application/json",
        ...options.headers,
    };

    // JSON menggunakan Content-Type application/json.
    // FormData tidak boleh diberi Content-Type manual.
    if (!(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    // Menambahkan JWT ke header jika token tersedia.
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const result = await response.json().catch(() => ({}));

    // Token tidak valid atau kedaluwarsa.
    // Jangan mengganggu proses login dan register.
    if (
        response.status === 401 &&
        token &&
        endpoint !== "/login" &&
        endpoint !== "/register"
    ) {
        localStorage.removeItem("token");
        localStorage.removeItem("userRole");
        localStorage.removeItem("userData");

        window.location.href = "login.html?session=expired";

        throw {
            status: 401,
            message: "Sesi berakhir. Silakan login kembali.",
        };
    }

    // Pengguna login tetapi tidak memiliki izin.
    if (response.status === 403) {
        throw {
            status: 403,
            message: result.message || "Anda tidak memiliki izin untuk mengakses fitur ini.",
            errors: result.errors || {},
        };
    }

    // Menangani error lainnya.
    if (!response.ok) {
        throw {
            status: response.status,
            message: result.message || "Terjadi kesalahan pada server.",
            errors: result.errors || {},
        };
    }

    return result;
}
