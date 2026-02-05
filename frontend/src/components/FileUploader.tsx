import React, { useState, useRef } from 'react';
import { Upload, X, File, Loader2, CheckCircle, FolderPlus, Files } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

interface FileUploaderProps {
    onUpload: (files: { name: string, content: string, path: string }[], commitMessage: string) => Promise<void>;
    isOpen: boolean;
    onClose: () => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onUpload, isOpen, onClose }) => {
    const [files, setFiles] = useState<{ name: string, content: string, path: string }[]>([]);
    const [commitMessage, setCommitMessage] = useState('Upload files commit');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [uploadType, setUploadType] = useState<'files' | 'folder'>('files');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const folderInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            const totalToLoad = newFiles.length;
            let loadedCount = 0;

            newFiles.forEach(file => {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const path = file.webkitRelativePath ? file.webkitRelativePath.substring(0, file.webkitRelativePath.lastIndexOf('/') + 1) : "";
                    const fileName = file.name;

                    setFiles(prev => [...prev, {
                        name: fileName,
                        content: event.target?.result as string,
                        path: path
                    }]);

                    loadedCount++;
                    if (loadedCount === totalToLoad) {
                        setLoading(false);
                    }
                };
                reader.readAsText(file);
            });
            if (totalToLoad > 0) setLoading(true);
        }
    };

    const handleSubmit = async () => {
        if (!commitMessage.toLowerCase().includes('commit')) {
            toast.error('Commit message must contain the phrase "commit"');
            return;
        }
        setLoading(true);
        try {
            await onUpload(files, commitMessage);
            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                setFiles([]);
                setCommitMessage('Upload files commit');
                onClose();
            }, 2000);
        } catch (error) {
            console.error('Upload failed', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white dark:bg-[#161b22] border border-github-border-light dark:border-github-border-dark rounded-lg shadow-xl w-full max-w-2xl overflow-hidden"
            >
                <div className="flex items-center justify-between p-4 border-b border-github-border-light dark:border-github-border-dark bg-[#f6f8fa] dark:bg-[#161b22]">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Upload className="w-5 h-5 text-gray-400" />
                        {uploadType === 'folder' ? 'Upload Folder' : 'Upload Files'}
                    </h2>
                    <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6">
                    <div className="flex gap-2 mb-4">
                        <button
                            onClick={() => setUploadType('files')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md border transition-all ${uploadType === 'files'
                                ? 'bg-github-link text-white border-github-link'
                                : 'bg-gray-50 dark:bg-[#0d1117] border-github-border-light dark:border-github-border-dark hover:bg-gray-100 dark:hover:bg-gray-800'
                                }`}
                        >
                            <Files className="w-4 h-4" />
                            Files
                        </button>
                        <button
                            onClick={() => setUploadType('folder')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-md border transition-all ${uploadType === 'folder'
                                ? 'bg-github-link text-white border-github-link'
                                : 'bg-gray-50 dark:bg-[#0d1117] border-github-border-light dark:border-github-border-dark hover:bg-gray-100 dark:hover:bg-gray-800'
                                }`}
                        >
                            <FolderPlus className="w-4 h-4" />
                            Folder
                        </button>
                    </div>

                    <div className="border-2 border-dashed border-github-border-light dark:border-github-border-dark rounded-lg p-8 text-center hover:border-github-link transition-colors cursor-pointer relative bg-gray-50 dark:bg-[#0d1117]">
                        <input
                            ref={uploadType === 'files' ? fileInputRef : folderInputRef}
                            type="file"
                            multiple={uploadType === 'files'}
                            {...({
                                webkitdirectory: uploadType === 'folder' ? "" : undefined,
                                directory: uploadType === 'folder' ? "" : undefined,
                            } as any)}
                            onChange={handleFileChange}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <Upload className="w-10 h-10 text-gray-400 mx-auto mb-4" />
                        <p className="text-sm font-medium">Click or drag {uploadType} here to upload</p>
                        <p className="text-xs text-gray-500 mt-1 italic">
                            {uploadType === 'folder' ? 'Selection will preserve directory structure' : 'Select one or more individual files'}
                        </p>
                    </div>

                    <AnimatePresence>
                        {files.length > 0 && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                className="mt-6 space-y-2 overflow-hidden"
                            >
                                <h4 className="text-xs font-semibold text-gray-500 uppercase flex justify-between">
                                    <span>Prepared {files.length} items</span>
                                    <button onClick={() => setFiles([])} className="text-github-link hover:underline normal-case">Clear all</button>
                                </h4>
                                <div className="max-h-48 overflow-y-auto pr-2 space-y-1 custom-scrollbar">
                                    {files.map((file, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-[#1c2128] rounded border border-github-border-light dark:border-github-border-dark">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <File className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                                                <div className="flex flex-col min-w-0">
                                                    <span className="text-xs font-medium truncate">{file.name}</span>
                                                    {file.path && <span className="text-[10px] text-gray-500 truncate">{file.path}</span>}
                                                </div>
                                            </div>
                                            <button onClick={() => setFiles(files.filter((_, i) => i !== idx))} className="text-gray-400 hover:text-red-500 transition-colors shrink-0">
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <div className="mt-6">
                        <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">
                            Commit Message (must contain "commit")
                        </label>
                        <input
                            type="text"
                            value={commitMessage}
                            onChange={(e) => setCommitMessage(e.target.value)}
                            placeholder="Describe your changes..."
                            className={`w-full px-3 py-2 bg-white dark:bg-[#0d1117] border rounded-md text-sm outline-none transition-all ${commitMessage.toLowerCase().includes('commit')
                                ? 'border-github-border-light dark:border-github-border-dark focus:border-github-link'
                                : 'border-red-500 focus:border-red-500'
                                }`}
                        />
                        {!commitMessage.toLowerCase().includes('commit') && (
                            <p className="text-[10px] text-red-500 mt-1">
                                Message must contain the word "commit"
                            </p>
                        )}
                    </div>

                    <div className="mt-8 flex justify-end gap-3">
                        <button onClick={onClose} className="px-4 py-2 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors">
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={files.length === 0 || loading || success}
                            className="px-6 py-2 bg-[#2da44e] hover:bg-[#2c974b] text-white rounded-md text-sm font-semibold flex items-center gap-2 disabled:opacity-50 transition-all shadow-sm"
                        >
                            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : success ? <CheckCircle className="w-4 h-4" /> : 'Commit Upload'}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
