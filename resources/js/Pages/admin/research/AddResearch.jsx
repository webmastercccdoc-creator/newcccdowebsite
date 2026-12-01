import { useState } from 'react';
import axios from 'axios';
import { ConfirmModal } from '@/components/admin/Modal';
import LoadingSpinner from '@/components/LoadingSpinner';
import { normalizeDoi } from '../../../utils/doi';

export default function AddResearch({ onSuccess, onCancel }) {
    // Generate an array of years starting from 10 years ago up to next year
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 12 }, (_, i) => currentYear + 1 - i);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        author: '',
        doi: '',
        status: 'ongoing',
        researchYear: currentYear.toString()
    });
    const [pdfFile, setPdfFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type === 'application/pdf') {
            setPdfFile(file);
        } else if (file) {
            alert('Please upload a valid PDF file.');
            e.target.value = null; 
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setShowConfirmModal(true);
    };

    const performSubmit = async () => {
        let doi;
        try {
            doi = normalizeDoi(formData.doi);
        } catch (error) {
            setShowConfirmModal(false);
            alert(error.message);
            return;
        }

        setShowConfirmModal(false);
        setIsSubmitting(true);

        try {
            const submitData = new FormData();
            submitData.append('title', formData.title);
            submitData.append('description', formData.description);
            submitData.append('author', formData.author);
            submitData.append('doi', doi);
            submitData.append('status', formData.status);
            submitData.append('year', formData.researchYear);

            if (pdfFile) {
                submitData.append('pdf_file', pdfFile);
            }

            await axios.post('/admin/research', submitData);

            setSuccessMessage('Research created successfully.');
            setShowSuccessModal(true);
        } catch (error) {
            console.error('Failed to create research:', error);
            const message = error.response?.data?.message
                || (error.response?.data?.errors ? Object.values(error.response.data.errors).flat().join('\n') : null)
                || 'Failed to create research. Please try again.';
            alert(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSuccessClose = () => {
        setShowSuccessModal(false);
        setSuccessMessage('');
        if (onSuccess) onSuccess();
    };

    return (
        <div className="w-full">
            <form onSubmit={handleSubmit}>
                {/* Two Containers Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* LEFT CONTAINER (3 Inputs: Title, Author, Description) */}
                    <div className="bg-gray-50/50 p-6 rounded-xl border border-gray-200 space-y-5 flex flex-col">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Research Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                required
                                placeholder="Enter research title"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm bg-white"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Author(s)
                            </label>
                            <input
                                type="text"
                                name="author"
                                value={formData.author}
                                onChange={handleInputChange}
                                placeholder="e.g., John Doe, Jane Smith"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm bg-white"
                            />
                        </div>

                        <div className="flex-grow flex flex-col">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                placeholder="Brief abstract or description"
                                className="w-full flex-grow px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm resize-none bg-white min-h-[100px]"
                            />
                        </div>
                    </div>

                    {/* RIGHT CONTAINER (3 Inputs: DOI, Status, Research Year) */}
                    <div className="bg-gray-50/50 p-6 rounded-xl border border-gray-200 space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                DOI
                            </label>
                            <input
                                type="text"
                                name="doi"
                                value={formData.doi}
                                onChange={handleInputChange}
                                maxLength={255}
                                placeholder="10.1234/abcd"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm bg-white"
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Enter the DOI identifier. A doi.org URL is also accepted and saved as its identifier.
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Status
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm bg-white"
                            >
                                <option value="ongoing">Ongoing</option>
                                <option value="completed">Published</option>
                                <option value="planned">Planned</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Research Year
                            </label>
                            <select
                                name="researchYear"
                                value={formData.researchYear}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm bg-white"
                            >
                                {years.map(year => (
                                    <option key={year} value={year}>
                                        {year}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* PDF Upload Section (Full Width underneath) */}
                <div className="mt-6 bg-gray-50/50 p-6 rounded-xl border border-gray-200">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Upload PDF File
                    </label>
                    <div className="flex justify-center rounded-lg border border-dashed border-gray-300 px-6 py-6 hover:border-blue-500 transition-colors bg-white">
                        <div className="text-center">
                            <svg className="mx-auto h-10 w-10 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <div className="mt-3 flex text-sm text-gray-600 justify-center">
                                <label
                                    htmlFor="file-upload"
                                    className="relative cursor-pointer rounded-md font-medium text-blue-600 focus-within:outline-none hover:text-blue-500"
                                >
                                    <span>Upload a PDF file</span>
                                    <input 
                                        id="file-upload" 
                                        name="file-upload" 
                                        type="file" 
                                        accept=".pdf"
                                        className="sr-only" 
                                        onChange={handleFileChange}
                                    />
                                </label>
                                <p className="pl-1">or drag and drop</p>
                            </div>
                        </div>
                    </div>
                    {pdfFile && (
                        <div className="mt-3 flex items-center gap-2 text-sm text-gray-700 bg-blue-50 p-3 rounded-lg border border-blue-100">
                            <svg className="w-5 h-5 text-blue-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="font-medium truncate">{pdfFile.name}</span>
                            <button 
                                type="button" 
                                onClick={() => setPdfFile(null)} 
                                className="ml-auto text-red-500 hover:text-red-700 font-medium text-xs uppercase tracking-wider"
                            >
                                Remove
                            </button>
                        </div>
                    )}
                </div>

                {/* Form Actions */}
                <div className="pt-6 mt-6 flex items-center justify-end gap-3 border-t border-gray-200">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={isSubmitting}
                        className="px-6 py-2.5 bg-white border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-2.5 bg-gray-700 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Creating...' : 'Create Research'}
                    </button>
                </div>
            </form>

            <ConfirmModal
                isOpen={showConfirmModal}
                onClose={() => setShowConfirmModal(false)}
                onConfirm={performSubmit}
                title="Create Research"
                message="Are you sure you want to create this research record?"
                confirmText="Create Research"
                cancelText="Cancel"
                confirmColor="bg-gray-700 hover:bg-gray-800"
                loading={isSubmitting}
            />

            <SuccessModal
                isOpen={showSuccessModal}
                onClose={handleSuccessClose}
                title="Success"
                message={successMessage}
            />

            {isSubmitting && (
                <div className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/40 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl px-10 py-8 flex flex-col items-center gap-4">
                        <LoadingSpinner
                            size={56}
                            color="text-gray-700"
                            text="Creating research..."
                        />
                        <p className="text-xs text-gray-500">Please don't close this window</p>
                    </div>
                </div>
            )}
        </div>
    );
}

function SuccessModal({ isOpen, onClose, title = 'Success', message = '' }) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50" onClick={onClose} />
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
                <div className="flex flex-col items-center text-center">
                    <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
                        <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
                    <p className="text-sm text-gray-600 whitespace-pre-line mb-6">{message}</p>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full px-5 py-2.5 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                    >
                        OK
                    </button>
                </div>
            </div>
        </div>
    );
}