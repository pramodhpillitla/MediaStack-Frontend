import api from "./axios";

export const subscribeToChannel = async (channelId) => {
    const { data } = await api.post(`/subscriptions/${channelId}`);
    return data.data;
};

export const unsubscribeFromChannel = async (channelId) => {
    const { data } = await api.delete(`/subscriptions/${channelId}`);
    return data.data;
};

export const getChannelSubscribers = async (channelId) => {
    const { data } = await api.get(`/subscriptions/channel/${channelId}`);
    return data.data;
};

export const getSubscribedChannels = async (userId) => {
    const { data } = await api.get(`/subscriptions/user/${userId}`);
    return data.data;
};
