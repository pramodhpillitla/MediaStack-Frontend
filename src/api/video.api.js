import api from "./axios";

export const getAllVideos = async ({ page = 1, limit = 12, query = "" } = {}) => {
    const params = { page, limit };
    if (query.trim()) {
        params.query = query.trim();
    }
    const { data } = await api.get("/videos", { params });
    return data.data;
};

export const getVideoById = async (videoId) => {
    const { data } = await api.get(`/videos/${videoId}`);
    return data.data;
};

export const getVideosByUser = async (userId, { page = 1, limit = 12 } = {}) => {
    const { data } = await api.get(`/videos/user/${userId}`, {
        params: { page, limit },
    });
    return data.data;
};

export const uploadVideo = async (formData, onUploadProgress) => {
    const { data } = await api.post("/videos", formData, {
        onUploadProgress,
    });
    return data.data;
};

export const updateVideo = async (videoId, payload) => {
    const { data } = await api.patch(`/videos/${videoId}`, payload);
    return data.data;
};

export const deleteVideo = async (videoId) => {
    const { data } = await api.delete(`/videos/${videoId}`);
    return data.data;
};
