import api from './api';

export type { Branch } from './gitService';

export interface ProcessResult {
    id: string;
    name: string;
    slug: string;
    description: string;
    visibility: 'PUBLIC' | 'PRIVATE';
}

export interface OrganizationResult {
    id: string;
    name: string;
    slug: string;
    description: string;
}

export const searchService = {
    searchProcesses: async (query: string): Promise<ProcessResult[]> => {
        const response = await api.get(`/process/search?q=${encodeURIComponent(query)}`);
        return response.data;
    },

    searchOrganizations: async (query: string): Promise<OrganizationResult[]> => {
        const response = await api.get(`/organization/search?q=${encodeURIComponent(query)}`);
        return response.data;
    }
};
