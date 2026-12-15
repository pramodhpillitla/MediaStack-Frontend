import axios from "axios";

const api = axios.create({
    baseURL: "/api/v1",
    withCredentials: true,
});

const AUTH_SKIP_REFRESH_PATHS = [
    "/users/login",
    "/users/register",
    "/users/refresh-token",
];

let refreshPromise = null;

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const status = error.response?.status;
        const requestUrl = originalRequest?.url || "";

        const shouldSkipRefresh = AUTH_SKIP_REFRESH_PATHS.some((path) =>
            requestUrl.includes(path)
        );

        if (status !== 401 || !originalRequest || originalRequest._retry || shouldSkipRefresh) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            if (!refreshPromise) {
                refreshPromise = api
                    .post("/users/refresh-token")
                    .finally(() => {
                        refreshPromise = null;
                    });
            }

            await refreshPromise;
            return api(originalRequest);
        } catch (refreshError) {
            return Promise.reject(refreshError);
        }
    }
);

export default api;
