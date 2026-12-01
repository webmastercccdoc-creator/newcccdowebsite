import { useState, useEffect } from 'react';
import AdminLayout from '../../../layouts/AdminLayout';
import axios from 'axios';
import AddResearch from './AddResearch';
import EditResearch from './EditResearch'; // <-- Import the new wrapper

export default function Research() {
    const [research, setResearch] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Tab state
    const [activeTab, setActiveTab] = useState('all'); // 'all' | 'add'

    // Edit Modal State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedResearch, setSelectedResearch] = useState(null);

    useEffect(() => {
        fetchResearch();
    }, []);

    const fetchResearch = async () => {
        try {
            const response = await axios.get('/api/research');
            setResearch(response.data || []);
        } catch (error) {
            console.error('Failed to fetch research data:', error);
            setResearch([]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleResearchCreated = () => {
        setActiveTab('all');
        fetchResearch();
    };

    const handleResearchUpdated = () => {
        setIsEditModalOpen(false);
        setSelectedResearch(null);
        fetchResearch(); // Refresh the table
    };

    const openEditModal = (item) => {
        setSelectedResearch(item);
        setIsEditModalOpen(true);
    };

    const closeEditModal = () => {
        setIsEditModalOpen(false);
        setSelectedResearch(null);
    };

    return (
        <AdminLayout title="Research Management">
            <div className="space-y-6">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm text-gray-600">Manage and track departmental research projects</p>
                        <p className="text-xs text-gray-500 mt-1">View all ongoing, published.</p>
                    </div>
                </div>

                {/* Informational Banner */}
                <div className="rounded-xl border border-blue-100 bg-[#f2f7ff] p-5 sm:p-6 flex items-start gap-4">
                    <div className="flex-shrink-0 mt-0.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-[#1a4fa0] mb-1">
                            Research Project Management
                        </h3>
                        <p className="text-sm text-[#1a4fa0]/80 leading-relaxed">
                            Add new research projects to your department's portfolio. You can track their status (Ongoing, published) and manage details in the list below.
                        </p>
                    </div>
                </div>

                {/* Tabs Container */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                    
                    {/* Tabs Navigation */}
                    <div className="border-b border-gray-200 px-6">
                        <nav className="flex space-x-8" aria-label="Tabs">
                            <button
                                onClick={() => setActiveTab('all')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                                    activeTab === 'all'
                                        ? 'border-blue-600 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                All Research
                                <span className={`ml-2 px-2.5 py-0.5 text-xs rounded-full ${activeTab === 'all' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                                    {research.length}
                                </span>
                            </button>
                            <button
                                onClick={() => setActiveTab('add')}
                                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                                    activeTab === 'add'
                                        ? 'border-blue-600 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                Add Research
                            </button>
                        </nav>
                    </div>

                    {/* Tab Content */}
                    <div className="p-0">
                        {/* ALL RESEARCH TAB */}
                        {activeTab === 'all' && (
                            <div className="w-full">
                                {isLoading ? (
                                    <div className="p-6">
                                        <div className="animate-pulse space-y-4">
                                            {[...Array(3)].map((_, i) => (
                                                <div key={i} className="h-20 bg-gray-100 rounded"></div>
                                            ))}
                                        </div>
                                    </div>
                                ) : research.length === 0 ? (
                                    <div className="p-12 text-center text-gray-500">
                                        <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                        </svg>
                                        <p className="text-gray-500 font-medium">No research projects found</p>
                                        <p className="text-gray-400 text-sm mt-1">Switch to the "Add Research" tab to create your first project.</p>
                                        <button
                                            onClick={() => setActiveTab('add')}
                                            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                            </svg>
                                            Add Research
                                        </button>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full min-w-[900px] text-left border-collapse">
                                            <thead className="bg-[#f8f9fa] border-b border-gray-200">
                                                <tr>
                                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Title & Description</th>
                                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Researcher</th>
                                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">DOI Link</th>
                                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Year</th>
                                                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {research.map((item) => (
                                                    <tr key={item.id} className="transition-colors hover:bg-gray-50 bg-white">
                                                        <td className="px-6 py-4">
                                                            <p className="text-sm font-medium text-gray-900 line-clamp-2">{item.title}</p>
                                                            {item.description && (
                                                                <p 
                                                                    className="mt-1 text-xs text-gray-500 truncate max-w-[250px]"
                                                                    title={item.description}
                                                                >
                                                                    {item.description}
                                                                </p>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-gray-600">
                                                            {item.researcher || item.author || '-'}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm min-w-[200px]">
                                                            {item.doi ? (
                                                                <a
                                                                    href={item.doi}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="text-blue-600 hover:text-blue-800 hover:underline break-all"
                                                                >
                                                                    {item.doi}
                                                                </a>
                                                            ) : (
                                                                <span className="text-gray-400">-</span>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-gray-600">
                                                            {item.year || '-'}
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <div className="flex items-center justify-center gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEditModal(item)}
                                                                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                    </svg>
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-600 shadow-sm transition-colors hover:bg-red-50"
                                                                >
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                    </svg>
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ADD RESEARCH TAB */}
                        {activeTab === 'add' && (
                            <div className="p-6">
                                <AddResearch 
                                    onSuccess={handleResearchCreated} 
                                    onCancel={() => setActiveTab('all')} 
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* RENDER THE EDIT MODAL */}
            <EditResearch
                isOpen={isEditModalOpen}
                onClose={closeEditModal}
                onSave={handleResearchUpdated}
                research={selectedResearch}
            />
        </AdminLayout>
    );
}