import api from './api';

export interface User {
    id: string;
    username: string;
    email: string;
    full_name?: string;
    avatar_url?: string;
    verified: boolean;
}

export interface LoginResponse {
    access_token: string;
    token_type: string;
}

export const authService = {
    login: async (email: string, password: string): Promise<LoginResponse> => {
        const response = await api.post('/auth/login', { email, password });
        return response.data;
    },

    register: async (data: any): Promise<User> => {
        const response = await api.post('/user/register', data);
        return response.data;
    },

    getCurrentUser: async (): Promise<User> => {
        const response = await api.get('/user/me');
        return response.data;
    },

    verifyEmail: async (token: string): Promise<void> => {
        await api.get(`/user/verify/${token}`);
    },
    logout: () => {
        localStorage.removeItem('token');
    }
};
