import React, { useState, useEffect } from 'react';
import { X, FileText, Copy, Check, Edit2, Save, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface FileContentModalProps {
    isOpen: boolean;
    onClose: () => void;
    fileName: string;
    content: string | null;
    onSave?: (newContent: string, commitMessage: string) => Promise<void>;
}

export const FileContentModal: React.FC<FileContentModalProps> = ({ isOpen, onClose, fileName, content, onSave }) => {
    const [copied, setCopied] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState('');
    const [commitMessage, setCommitMessage] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (content !== null) {
            setEditContent(content);
        }
    }, [content]);

    useEffect(() => {
        if (!isOpen) {
            setIsEditing(false);
        } else {
            setCommitMessage(`Update ${fileName} commit`);
        }
    }, [isOpen, fileName]);

    const handleCopy = () => {
        if (content) {
            navigator.clipboard.writeText(content);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const handleSave = async () => {
        if (onSave) {
            if (!commitMessage.toLowerCase().includes('commit')) {
                alert('Commit message must contain the phrase "commit"');
                return;
            }
            setIsSaving(true);
            try {
                await onSave(editContent, commitMessage);
                setIsEditing(false);
            } catch (error) {
                console.error('Failed to save file', error);
                const msg = (error as any).response?.data?.detail || 'Failed to save file';
                alert(msg);
            } finally {
                setIsSaving(false);
            }
        }
    };

    const getLanguage = (filename: string) => {
        const ext = filename.split('.').pop()?.toLowerCase();
        switch (ext) {
            case 'js': case 'jsx': return 'javascript';
            case 'ts': case 'tsx': return 'typescript';
            case 'py': return 'python';
            case 'html': return 'html';
            case 'css': return 'css';
            case 'json': return 'json';
            case 'md': return 'markdown';
            default: return 'text';
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="bg-white dark:bg-[#0d1117] border border-github-border-light dark:border-github-border-dark rounded-lg shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-github-border-light dark:border-github-border-dark bg-[#f6f8fa] dark:bg-[#161b22]">
                            <div className="flex items-center gap-3">
                                <FileText className="w-5 h-5 text-gray-400" />
                                <h2 className="text-sm font-semibold truncate">
                                    {fileName}
                                    {isEditing && <span className="ml-2 text-xs font-normal text-github-link italic">(Editing)</span>}
                                </h2>
                            </div>
                            <div className="flex items-center gap-2">
                                {!isEditing ? (
                                    <>
                                        {onSave && (
                                            <button
                                                onClick={() => setIsEditing(true)}
                                                className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium bg-white dark:bg-[#21262d] border border-github-border-light dark:border-github-border-dark hover:bg-gray-50 dark:hover:bg-[#30363d] rounded-md transition-colors shadow-sm"
                                            >
                                                <Edit2 className="w-3.5 h-3.5" />
                                                Edit
                                            </button>
                                        )}
                                        <button
                                            onClick={handleCopy}
                                            className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-colors text-gray-500"
                                            title="Copy content"
                                        >
                                            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => setIsEditing(false)}
                                        className="text-xs text-red-500 hover:underline px-2"
                                    >
                                        Cancel
                                    </button>
                                )}
                                <button
                                    onClick={onClose}
                                    className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-800 rounded-md transition-colors text-gray-500"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-auto bg-white dark:bg-[#0d1117] relative">
                            {isEditing ? (
                                <textarea
                                    value={editContent}
                                    onChange={(e) => setEditContent(e.target.value)}
                                    className="w-full h-full p-6 bg-transparent outline-none font-mono text-sm leading-relaxed dark:text-gray-300 resize-none min-h-[400px]"
                                    autoFocus
                                />
                            ) : (
                                <div className="p-2">
                                    <SyntaxHighlighter
                                        language={getLanguage(fileName)}
                                        style={vscDarkPlus}
                                        customStyle={{
                                            margin: 0,
                                            padding: '1.5rem',
                                            fontSize: '0.875rem',
                                            lineHeight: '1.5',
                                            backgroundColor: 'transparent',
                                            minHeight: '400px'
                                        }}
                                        codeTagProps={{
                                            style: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace' }
                                        }}
                                    >
                                        {content || ''}
                                    </SyntaxHighlighter>
                                    {!content && (
                                        <div className="p-8 text-center text-gray-400 italic">No content</div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-3 border-t border-github-border-light dark:border-github-border-dark bg-[#f6f8fa] dark:bg-[#161b22] flex flex-col md:flex-row justify-between items-center gap-4">
                            <div className="flex flex-col gap-1 w-full md:w-auto">
                                <div className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                                    {isEditing ? "UTF-8 • CR/LF" : `${getLanguage(fileName).toUpperCase()} • Read Only`}
                                </div>
                                {isEditing && (
                                    <div className="flex flex-col gap-1 mt-1">
                                        <input
                                            type="text"
                                            value={commitMessage}
                                            onChange={(e) => setCommitMessage(e.target.value)}
                                            placeholder="Commit message (must contain 'commit')"
                                            className={`text-xs px-2 py-1 bg-white dark:bg-[#0d1117] border rounded-md outline-none min-w-[300px] ${commitMessage.toLowerCase().includes('commit')
                                                    ? 'border-github-border-light dark:border-github-border-dark focus:border-github-link'
                                                    : 'border-red-500 focus:border-red-500'
                                                }`}
                                        />
                                        {!commitMessage.toLowerCase().includes('commit') && (
                                            <span className="text-[10px] text-red-500">Must contain "commit"</span>
                                        )}
                                    </div>
                                )}
                            </div>
                            <div className="flex gap-2">
                                {isEditing ? (
                                    <button
                                        onClick={handleSave}
                                        disabled={isSaving}
                                        className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium bg-[#2da44e] hover:bg-[#2c974b] text-white rounded-md transition-colors shadow-sm disabled:opacity-50"
                                    >
                                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                        Save and Commit
                                    </button>
                                ) : (
                                    <button
                                        onClick={onClose}
                                        className="px-4 py-1.5 text-sm font-medium bg-white dark:bg-[#21262d] border border-github-border-light dark:border-github-border-dark hover:bg-gray-50 dark:hover:bg-[#30363d] rounded-md transition-colors shadow-sm"
                                    >
                                        Close
                                    </button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
