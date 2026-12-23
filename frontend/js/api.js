
async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const headers = {
        Accept: "application/json",
        ...options.headers,
    };

    // Jika request bukan FormData, gunakan JSON.
    if (!(options.body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
    }

    // Jika token tersedia, kirim sebagai Bearer Token.
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw {
            status: response.status,
            message: result.message || "Terjadi kesalahan pada server.",
            errors: result.errors || {},
        };
    }

    return result;
}
