import api from "./axios";

export const registerUser = async (formData) => {
    const { data } = await api.post("/users/register", formData);
    return data.data;
};

export const loginUser = async (credentials) => {
    const { data } = await api.post("/users/login", credentials);
    return data.data;
};

export const logoutUser = async () => {
    const { data } = await api.post("/users/logout");
    return data.data;
};

export const getCurrentUser = async () => {
    const { data } = await api.get("/users/current-user");
    return data.data;
};

export const getChannelProfile = async (username) => {
    const { data } = await api.get(`/users/c/${encodeURIComponent(username)}`);
    return data.data;
};

export const updateAccountDetails = async ({ fullName, email }) => {
    const { data } = await api.patch("/users/update-account", { fullName, email });
    return data.data;
};

export const changePassword = async ({ oldPassword, newPassword }) => {
    const { data } = await api.post("/users/change-password", {
        oldPassword,
        newPassword,
    });
    return data.data;
};

export const updateUserAvatar = async (file) => {
    const formData = new FormData();
    formData.append("avatar", file);
    const { data } = await api.patch("/users/avatar", formData);
    return data.data;
};

export const updateUserCoverImage = async (file) => {
    const formData = new FormData();
    formData.append("coverImage", file);
    const { data } = await api.patch("/users/cover-image", formData);
    return data.data;
};
