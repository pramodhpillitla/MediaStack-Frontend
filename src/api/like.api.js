import api from "./axios";

export const getVideoLikes = async (videoId) => {
    const { data } = await api.get(`/likes/${videoId}`);
    return data.data;
};

export const likeVideo = async (videoId) => {
    const { data } = await api.post(`/likes/${videoId}`);
    return data.data;
};

export const unlikeVideo = async (videoId) => {
    const { data } = await api.delete(`/likes/${videoId}`);
    return data.data;
};
