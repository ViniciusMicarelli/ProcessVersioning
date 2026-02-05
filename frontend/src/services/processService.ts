import api from './api';

export interface Process {
    id: string;
    name: string;
    slug: string;
    description?: string;
    visibility: 'PUBLIC' | 'PRIVATE';
    owner_org_id?: string;
    owner_user_id?: string;
}

export const processService = {
    getProcesses: async (orgIdOrSlug?: string): Promise<Process[]> => {
        const params = orgIdOrSlug ? { organization_id_or_slug: orgIdOrSlug } : {};
        const response = await api.get('/process/', { params });
        return response.data;
    },

    createProcess: async (data: {
        name: string;
        slug: string;
        description?: string;
        visibility: 'PUBLIC' | 'PRIVATE';
        owner_org_id?: string;
    }): Promise<Process> => {
        const response = await api.post('/process/', data);
        return response.data;
    },

    getProcess: async (id: string): Promise<Process> => {
        const response = await api.get(`/process/${id}`);
        return response.data;
    },

    deleteProcess: async (id: string): Promise<void> => {
        await api.delete(`/process/${id}`);
    }
};
