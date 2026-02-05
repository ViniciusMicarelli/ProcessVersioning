import api from './api';

export interface UserUpdateData {
    username?: string;
    email?: string;
    full_name?: string;
    avatar_url?: string;
    password?: string;
}

export const userService = {
    getMe: async () => {
        const response = await api.get('/user/me');
        return response.data;
    },

    updateMe: async (data: UserUpdateData) => {
        const response = await api.patch('/user/me', data);
        return response.data;
    }
};
