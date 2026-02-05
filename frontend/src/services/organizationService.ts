import api from './api';

export interface Organization {
    id: string;
    name: string;
    slug: string;
    description?: string;
    role?: 'OWNER' | 'ADMIN' | 'MEMBER';
    permissions: string[];
}

export interface OrganizationMember {
    user: {
        id: string;
        username: string;
        email: string;
        full_name?: string;
        active: boolean;
    };
    role: 'OWNER' | 'ADMIN' | 'MEMBER';
}

export const organizationService = {
    getMyOrganizations: async (): Promise<Organization[]> => {
        const response = await api.get('/organization/my');
        return response.data;
    },

    getOrganization: async (id: string): Promise<Organization> => {
        const response = await api.get(`/organization/${id}`);
        return response.data;
    },

    deleteOrganization: async (id: string): Promise<void> => {
        await api.delete(`/organization/${id}`);
    },

    createOrganization: async (data: { name: string; slug: string; description?: string }): Promise<Organization> => {
        const response = await api.post('/organization/', data);
        return response.data;
    },

    getMembers: async (id: string): Promise<OrganizationMember[]> => {
        const response = await api.get(`/organization/${id}/members`);
        return response.data;
    }
};
