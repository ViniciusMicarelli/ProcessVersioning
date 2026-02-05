import React, { useState, useMemo } from 'react';
import { File, Folder, ChevronRight, Home, ArrowLeft } from 'lucide-react';

interface FileItem {
    id: string;
    path: string;
    name: string;
    content?: string | null;
    commit_message?: string | null;
    author_name?: string | null;
    last_modified_at?: string | null;
}

const formatRelativeTime = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return date.toLocaleDateString();
};

interface FileBrowserProps {
    files: FileItem[];
    onFileSelect?: (file: FileItem) => void;
}

export const FileBrowser: React.FC<FileBrowserProps> = ({ files, onFileSelect }) => {
    const [currentPath, setCurrentPath] = useState<string>('');

    const virtualTree = useMemo(() => {
        const tree: any = {};
        files.forEach(file => {
            const parts = file.path ? file.path.split('/') : [];
            let current = tree;

            parts.forEach(part => {
                if (part === "") return;
                if (!current[part]) {
                    current[part] = { _isDir: true, _items: {} };
                }
                current = current[part]._items;
            });

            current[file.name] = { ...file, _isDir: false };
        });
        return tree;
    }, [files]);

    const getNestedData = (tree: any, path: string) => {
        if (!path) return tree;
        const parts = path.split('/');
        let current = tree;
        for (const part of parts) {
            if (current && current[part] && current[part]._isDir) {
                current = current[part]._items;
            } else {
                return {};
            }
        }
        return current;
    };

    const currentData = useMemo(() => getNestedData(virtualTree, currentPath), [virtualTree, currentPath]);

    const navigateTo = (path: string) => {
        setCurrentPath(path);
    };

    const goBack = () => {
        if (!currentPath) return;
        const parts = currentPath.split('/');
        parts.pop();
        setCurrentPath(parts.join('/'));
    };

    const pathParts = currentPath ? currentPath.split('/') : [];

    const renderItem = (name: string, item: any) => {
        const itemPath = currentPath ? `${currentPath}/${name}` : name;
        const isDirectory = item._isDir;

        if (isDirectory) {
            return (
                <div
                    key={itemPath}
                    onClick={() => navigateTo(itemPath)}
                    className="flex items-center gap-3 py-2 px-4 hover:bg-gray-100 dark:hover:bg-[#161b22] rounded-md cursor-pointer transition-colors group border-b border-github-border-light dark:border-github-border-dark last:border-0"
                >
                    <Folder className="w-4 h-4 text-github-link" />
                    <span className="text-sm font-medium flex-1">{name}</span>
                    <ChevronRight className="w-4 h-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
            );
        }

        return (
            <div
                key={itemPath}
                onClick={() => onFileSelect?.(item)}
                className="flex items-center gap-3 py-2 px-4 hover:bg-gray-100 dark:hover:bg-[#161b22] rounded-md cursor-pointer transition-colors group border-b border-github-border-light dark:border-github-border-dark last:border-0"
            >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                    <File className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="text-sm font-medium truncate">{name}</span>
                </div>

                {item.commit_message && (
                    <span className="text-xs text-gray-500 truncate max-w-[40%] hidden lg:block">
                        {item.commit_message}
                    </span>
                )}

                <div className="flex items-center gap-4 shrink-0 text-xs text-gray-400">
                    {item.author_name && (
                        <span className="hidden sm:block">{item.author_name}</span>
                    )}
                    <span className="min-w-[70px] text-right">
                        {formatRelativeTime(item.last_modified_at)}
                    </span>
                </div>
            </div>
        );
    };

    return (
        <div className="bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-md overflow-hidden shadow-sm">
            {/* Header / Breadcrumbs */}
            <div className="bg-[#f6f8fa] dark:bg-[#161b22] border-b border-github-border-light dark:border-github-border-dark p-3 flex items-center gap-2">
                <button
                    onClick={() => navigateTo('')}
                    className="p-1 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-colors text-gray-500"
                    title="Home"
                >
                    <Home className="w-4 h-4" />
                </button>

                {currentPath && (
                    <button
                        onClick={goBack}
                        className="p-1 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-colors text-gray-500"
                        title="Back"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                )}

                <div className="h-4 w-[1px] bg-gray-300 dark:bg-gray-700 mx-1"></div>

                <div className="flex items-center overflow-x-auto no-scrollbar whitespace-nowrap text-sm font-medium">
                    <button
                        onClick={() => navigateTo('')}
                        className="hover:text-github-link hover:underline text-gray-500"
                    >
                        root
                    </button>
                    {pathParts.map((part, index) => (
                        <React.Fragment key={index}>
                            <span className="mx-1.5 text-gray-400">/</span>
                            <button
                                onClick={() => navigateTo(pathParts.slice(0, index + 1).join('/'))}
                                className={`hover:text-github-link hover:underline ${index === pathParts.length - 1 ? 'text-gray-900 dark:text-gray-200' : 'text-gray-500'}`}
                            >
                                {part}
                            </button>
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* List */}
            <div className="min-h-[200px]">
                {Object.entries(currentData).length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                        <Folder className="w-8 h-8 opacity-20 mb-2" />
                        <p className="text-sm">This directory is empty.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-github-border-light dark:divide-github-border-dark">
                        {Object.entries(currentData)
                            .sort(([aName, aItem], [bName, bItem]) => {
                                const aIsDir = (aItem as any)._isDir;
                                const bIsDir = (bItem as any)._isDir;
                                if (aIsDir && !bIsDir) return -1;
                                if (!aIsDir && bIsDir) return 1;
                                return aName.localeCompare(bName);
                            })
                            .map(([name, item]) => renderItem(name, item))
                        }
                    </div>
                )}
            </div>
        </div>
    );
};
