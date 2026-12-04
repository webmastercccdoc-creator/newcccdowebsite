import { useState, useEffect, useMemo } from 'react';
import AdminLayout from '../../../layouts/AdminLayout';
import axios from 'axios';
import AddResearch from './AddResearch';
import EditResearch from './EditResearch';
import { ConfirmModal } from '../../../components/admin/Modal';
import { getDoiUrl } from '../../../utils/doi';

export default function Research() {
    const [research, setResearch] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Tab state
    const [activeTab, setActiveTab] = useState('all'); // 'all' | 'add'

    // Search & Filter state
    const [searchQuery, setSearchQuery] = useState('');
    const [filterYear, setFilterYear] = useState('all');

    // Edit Modal State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedResearch, setSelectedResearch] = useState(null);
    const [researchToDelete, setResearchToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;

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
        setCurrentPage(1);
        fetchResearch();
    };

    const handleResearchUpdated = () => {
        setIsEditModalOpen(false);
        setSelectedResearch(null);
        fetchResearch();
    };

    const openEditModal = (item) => {
        setSelectedResearch(item);
        setIsEditModalOpen(true);
    };

    const closeEditModal = () => {
        setIsEditModalOpen(false);
        setSelectedResearch(null);
    };

    const handleDeleteResearch = async () => {
        if (!researchToDelete) return;

        setIsDeleting(true);
        try {
            await axios.delete(`/admin/research/${researchToDelete.id}`);
            const updatedResearch = research.filter((item) => item.id !== researchToDelete.id);
            setResearch(updatedResearch);
            setCurrentPage((page) => Math.min(
                page,
                Math.max(1, Math.ceil(updatedResearch.length / itemsPerPage))
            ));
            setResearchToDelete(null);
        } catch (error) {
            console.error('Failed to delete research:', error);
            alert(error.response?.data?.message || 'Failed to delete research. Please try again.');
        } finally {
            setIsDeleting(false);
        }
    };

    // ---- SEARCH & FILTER ----
    // Build a sorted, unique list of years for the dropdown
    const availableYears = useMemo(() => {
        const years = research
            .map((item) => item.year)
            .filter((y) => y !== null && y !== undefined && y !== '')
            .map((y) => String(y));
        return [...new Set(years)].sort((a, b) => b.localeCompare(a)); // newest first
    }, [research]);

    // Apply search + filters
    const filteredResearch = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return research.filter((item) => {
            // Search across title, description, researcher/author, DOI
            const matchesSearch =
                !q ||
                (item.title || '').toLowerCase().includes(q) ||
                (item.description || '').toLowerCase().includes(q) ||
                (item.researcher || item.author || '').toLowerCase().includes(q) ||
                (item.doi || '').toLowerCase().includes(q);

            // Year filter
            const matchesYear =
                filterYear === 'all' || String(item.year || '') === filterYear;

            return matchesSearch && matchesYear;
        });
    }, [research, searchQuery, filterYear]);

    const hasActiveFilters = searchQuery.trim() !== '' || filterYear !== 'all';

    const clearFilters = () => {
        setSearchQuery('');
        setFilterYear('all');
    };

    // Pagination Logic (now based on filteredResearch)
    const totalPages = Math.ceil(filteredResearch.length / itemsPerPage);
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentResearch = filteredResearch.slice(indexOfFirstItem, indexOfLastItem);

    const handlePageChange = (pageNumber) => {
        setCurrentPage(pageNumber);
    };

    // Reset to page 1 when switching tabs OR when search/filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, searchQuery, filterYear]);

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
                                            {[...Array(5)].map((_, i) => (
                                                <div key={i} className="h-20 bg-gray-100 rounded"></div>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        {/* ---- SEARCH & FILTER TOOLBAR (side by side) ---- */}
                                        {research.length > 0 && (
                                            <div className="border-b border-gray-200 px-6 py-4">
                                                <div className="flex flex-col gap-3">
                                                    {/* Search + Filter side by side */}
                                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                                        {/* Search input - takes remaining space */}
                                                        <div className="relative flex-1 min-w-0">
                                                            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                                                <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                                                </svg>
                                                            </div>
                                                            <input
                                                                type="text"
                                                                value={searchQuery}
                                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                                placeholder="Search by title, researcher, or DOI..."
                                                                className="block w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-10 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                            />
                                                            {searchQuery && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setSearchQuery('')}
                                                                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                                                                    aria-label="Clear search"
                                                                >
                                                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                                    </svg>
                                                                </button>
                                                            )}
                                                        </div>

                                                        {/* Year filter - fixed width */}
                                                        <select
                                                            value={filterYear}
                                                            onChange={(e) => setFilterYear(e.target.value)}
                                                            className="w-full sm:w-40 rounded-lg border border-gray-300 bg-white py-2 pl-3 pr-8 text-sm text-gray-700 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                        >
                                                            <option value="all">All Years</option>
                                                            {availableYears.map((year) => (
                                                                <option key={year} value={year}>{year}</option>
                                                            ))}
                                                        </select>

                                                        {/* Clear button */}
                                                        {hasActiveFilters && (
                                                            <button
                                                                type="button"
                                                                onClick={clearFilters}
                                                                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50 whitespace-nowrap"
                                                            >
                                                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                                </svg>
                                                                Clear
                                                            </button>
                                                        )}
                                                    </div>

                                                    {/* Result count when filtering */}
                                                    {hasActiveFilters && (
                                                        <p className="text-xs text-gray-500">
                                                            Showing <span className="font-medium text-gray-700">{filteredResearch.length}</span> of{' '}
                                                            <span className="font-medium text-gray-700">{research.length}</span> projects
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        )}

                                        {filteredResearch.length === 0 ? (
                                            <div className="p-12 text-center text-gray-500">
                                                {hasActiveFilters ? (
                                                    <>
                                                        <svg className="w-16 h-16 mx-auto text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                                        </svg>
                                                        <p className="text-gray-500 font-medium">No matching research projects</p>
                                                        <p className="text-gray-400 text-sm mt-1">Try adjusting your search or filters.</p>
                                                        <button
                                                            onClick={clearFilters}
                                                            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                                                        >
                                                            Clear filters
                                                        </button>
                                                    </>
                                                ) : (
                                                    <>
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
                                                    </>
                                                )}
                                            </div>
                                        ) : (
                                            <>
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
                                                            {currentResearch.map((item) => (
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
                                                                                href={getDoiUrl(item.doi)}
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
                                                                            <a
                                                                                href={getDoiUrl(item.doi) || undefined}
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                aria-disabled={!item.doi}
                                                                                title={item.doi ? 'Open DOI link' : 'No DOI link available'}
                                                                                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium shadow-sm transition-colors ${
                                                                                    item.doi
                                                                                        ? 'border-blue-200 bg-white text-blue-700 hover:bg-blue-50'
                                                                                        : 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400'
                                                                                }`}
                                                                            >
                                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                                                </svg>
                                                                                View
                                                                            </a>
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
                                                                                onClick={() => setResearchToDelete(item)}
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

                                                {/* Pagination Controls */}
                                                {totalPages > 1 && (
                                                    <div className="flex items-center justify-between border-t border-gray-200 bg-white px-6 py-4">
                                                        <div className="flex flex-1 justify-between sm:hidden">
                                                            <button
                                                                onClick={() => handlePageChange(currentPage - 1)}
                                                                disabled={currentPage === 1}
                                                                className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                Previous
                                                            </button>
                                                            <button
                                                                onClick={() => handlePageChange(currentPage + 1)}
                                                                disabled={currentPage === totalPages}
                                                                className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                Next
                                                            </button>
                                                        </div>
                                                        <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                                                            <div>
                                                                <p className="text-sm text-gray-700">
                                                                    Showing <span className="font-medium">{indexOfFirstItem + 1}</span> to <span className="font-medium">{Math.min(indexOfLastItem, filteredResearch.length)}</span> of{' '}
                                                                    <span className="font-medium">{filteredResearch.length}</span> results
                                                                </p>
                                                            </div>
                                                            <div>
                                                                <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                                                                    <button
                                                                        onClick={() => handlePageChange(currentPage - 1)}
                                                                        disabled={currentPage === 1}
                                                                        className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                                                    >
                                                                        <span className="sr-only">Previous</span>
                                                                        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                                                            <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                                                                        </svg>
                                                                    </button>
                                                                    
                                                                    {[...Array(totalPages)].map((_, index) => {
                                                                        const pageNumber = index + 1;
                                                                        if (
                                                                            pageNumber === 1 ||
                                                                            pageNumber === totalPages ||
                                                                            (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
                                                                        ) {
                                                                            return (
                                                                                <button
                                                                                    key={pageNumber}
                                                                                    onClick={() => handlePageChange(pageNumber)}
                                                                                    className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold focus:z-20 focus:outline-offset-0 ${
                                                                                        currentPage === pageNumber
                                                                                            ? 'z-10 bg-blue-600 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
                                                                                            : 'text-gray-900 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:outline-offset-0'
                                                                                    }`}
                                                                                >
                                                                                    {pageNumber}
                                                                                </button>
                                                                            );
                                                                        } else if (
                                                                            pageNumber === currentPage - 2 ||
                                                                            pageNumber === currentPage + 2
                                                                        ) {
                                                                            return (
                                                                                <span
                                                                                    key={pageNumber}
                                                                                    className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-700 ring-1 ring-inset ring-gray-300 focus:outline-offset-0"
                                                                                >
                                                                                    ...
                                                                                </span>
                                                                            );
                                                                        }
                                                                        return null;
                                                                    })}

                                                                    <button
                                                                        onClick={() => handlePageChange(currentPage + 1)}
                                                                        disabled={currentPage === totalPages}
                                                                        className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 disabled:cursor-not-allowed"
                                                                    >
                                                                        <span className="sr-only">Next</span>
                                                                        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                                                            <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                                                                        </svg>
                                                                    </button>
                                                                </nav>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </>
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

            <ConfirmModal
                isOpen={Boolean(researchToDelete)}
                onClose={() => setResearchToDelete(null)}
                onConfirm={handleDeleteResearch}
                title="Delete Research"
                message={`Are you sure you want to delete "${researchToDelete?.title || 'this research'}"? This action cannot be undone.`}
                confirmText="Delete"
                confirmColor="bg-red-600 hover:bg-red-700"
                loading={isDeleting}
            />

            <EditResearch
                isOpen={isEditModalOpen}
                onClose={closeEditModal}
                onSave={handleResearchUpdated}
                research={selectedResearch} 
            />
        </AdminLayout>
    );
}