import api from './api';

export interface Invite {
    id: string;
    email: string;
    role: string;
    owner_org_id: string;
    token: string;
    expires_at: string;
    created_at: string;
    organization?: {
        name: string;
        slug: string;
    };
}

export const inviteService = {
    getMyInvites: async (): Promise<Invite[]> => {
        const response = await api.get('/invites/my');
        return response.data;
    },

    acceptInvite: async (token: string): Promise<void> => {
        await api.post('/invites/accept', { token });
    },

    createInvite: async (orgId: string, email: string, role: 'MEMBER' | 'ADMIN'): Promise<Invite> => {
        const response = await api.post(`/invites/${orgId}`, { email, role });
        return response.data;
    }
};
