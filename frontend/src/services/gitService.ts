import api from './api';

export interface Version {
    id: string;
    process_id: string;
    author_id: string;
    parent_id?: string;
    message: string;
    data: Record<string, any>;
    files: {
        id: string;
        path: string;
        name: string;
        content?: string | null;
        commit_message?: string | null;
        author_name?: string | null;
        last_modified_at?: string | null;
    }[];
    created_at: string;
}

export interface Branch {
    id: string;
    process_id: string;
    name: string;
    current_version_id: string;
}

export interface PullRequest {
    id: string;
    process_id: string;
    author_id: string;
    source_branch_id: string;
    target_branch_id: string;
    title: string;
    description?: string;
    status: 'OPEN' | 'MERGED' | 'CLOSED';
    created_at: string;
    comments_count?: number;
}

export interface FileDiff {
    path: string;
    type: 'added' | 'modified' | 'deleted';
    content_before?: string;
    content_after?: string;
}

export const gitService = {
    getBranches: async (processId: string): Promise<Branch[]> => {
        const response = await api.get(`/process/${processId}/branches`);
        return response.data;
    },

    createBranch: async (processId: string, name: string, startEmpty: boolean = true): Promise<Branch> => {
        const response = await api.post(`/process/${processId}/branches`, {
            name,
            start_empty: startEmpty
        });
        return response.data;
    },

    commitChanges: async (branchId: string, message: string, data: Record<string, any>): Promise<Version> => {
        const response = await api.post(`/process/branch/${branchId}/commit`, { message, data });
        return response.data;
    },

    getVersion: async (versionId: string): Promise<Version> => {
        const response = await api.get(`/process/version/${versionId}`);
        return response.data;
    },

    getPullRequests: async (processId: string): Promise<PullRequest[]> => {
        try {
            const response = await api.get(`/process/${processId}/pulls`);
            return response.data;
        } catch {
            return [];
        }
    },

    createPullRequest: async (processId: string, data: { source_branch_id: string; target_branch_id: string; title: string; description?: string }): Promise<PullRequest> => {
        const response = await api.post(`/process/${processId}/pulls`, data);
        return response.data;
    },

    getPullRequestDiff: async (prId: string): Promise<FileDiff[]> => {
        const response = await api.get(`/process/pulls/${prId}/diff`);
        return response.data;
    },
    getPullRequestPreviewDiff: async (processId: string, sourceId: string, targetId: string): Promise<FileDiff[]> => {
        const response = await api.get(`/process/${processId}/pulls/preview-diff`, {
            params: { source_branch_id: sourceId, target_branch_id: targetId }
        });
        return response.data;
    },

    uploadFiles: async (versionId: string, files: { path: string; name: string; content: string }[]): Promise<void> => {
        await api.post(`/process/version/${versionId}/upload`, files);
    },

    getHistory: async (processId: string): Promise<Version[]> => {
        const response = await api.get(`/process/${processId}/history`);
        return response.data;
    },

    saveFile: async (branchId: string, path: string, name: string, content: string, commitMessage: string): Promise<Version> => {
        const newVersion = await gitService.commitChanges(branchId, commitMessage, {});
        await gitService.uploadFiles(newVersion.id, [{ path, name, content }]);
        return newVersion;
    },

    mergePullRequest: async (prId: string): Promise<PullRequest> => {
        const response = await api.post(`/process/pulls/${prId}/merge`);
        return response.data;
    }
};
