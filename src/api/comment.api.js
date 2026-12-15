import api from "./axios";

export const getVideoComments = async (videoId, { page = 1, limit = 10 } = {}) => {
    const { data } = await api.get(`/comments/${videoId}`, {
        params: { page, limit },
    });
    return data.data;
};

export const addComment = async (videoId, content) => {
    const { data } = await api.post(`/comments/${videoId}`, { content });
    return data.data;
};

export const deleteComment = async (commentId) => {
    const { data } = await api.delete(`/comments/${commentId}`);
    return data.data;
};
