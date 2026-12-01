import { useEffect, useState } from 'react';
import axios from 'axios';
import Modal, { ConfirmModal } from '@/components/admin/Modal';
import { getDoiIdentifier, normalizeDoi } from '../../../utils/doi';

const currentYear = new Date().getFullYear();
const availableYears = Array.from({ length: 12 }, (_, index) => currentYear + 1 - index);

export default function EditResearch({ isOpen, onClose, onSave, research }) {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        author: '',
        doi: '',
        status: 'ongoing',
        year: String(currentYear),
    });
    const [pdfFile, setPdfFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    useEffect(() => {
        if (!research) return;

        setFormData({
            title: research.title || '',
            description: research.description || '',
            author: research.author || research.researcher || '',
            doi: getDoiIdentifier(research.doi),
            status: research.status || 'ongoing',
            year: String(research.year || currentYear),
        });
        setPdfFile(null);
    }, [research]);

    const handleClose = () => {
        if (!isSubmitting) onClose?.();
    };

    const handleInputChange = (event) => {
        const { name, value } = event.target;
        setFormData((previous) => ({ ...previous, [name]: value }));
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        setIsConfirmOpen(true);
    };

    const handleUpdate = async () => {
        let doi;
        try {
            doi = normalizeDoi(formData.doi);
        } catch (error) {
            setIsConfirmOpen(false);
            alert(error.message);
            return;
        }

        setIsConfirmOpen(false);
        setIsSubmitting(true);

        try {
            const submitData = new FormData();
            Object.entries({ ...formData, doi }).forEach(([key, value]) => submitData.append(key, value));
            submitData.append('_method', 'PUT');

            if (pdfFile) {
                submitData.append('pdf_file', pdfFile);
            }

            await axios.post(`/admin/research/${research.id}`, submitData);
            onSave?.();
        } catch (error) {
            console.error('Failed to update research:', error);
            const message = error.response?.data?.message
                || (error.response?.data?.errors
                    ? Object.values(error.response.data.errors).flat().join('\n')
                    : null)
                || 'Failed to update research. Please try again.';
            alert(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen || !research) return null;

    const years = [...new Set([...availableYears, Number(formData.year)])]
        .sort((first, second) => second - first);

    return (
        <>
            <Modal
                isOpen={isOpen}
                onClose={handleClose}
                title="Edit Research"
                size="xl"
                showCloseButton={!isSubmitting}
                closeOnOverlayClick={!isSubmitting}
            >
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                            <label htmlFor="edit-research-title" className="mb-1 block text-sm font-medium text-gray-700">
                                Research Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                id="edit-research-title"
                                name="title"
                                type="text"
                                value={formData.title}
                                onChange={handleInputChange}
                                required
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label htmlFor="edit-research-author" className="mb-1 block text-sm font-medium text-gray-700">
                                Author(s)
                            </label>
                            <input
                                id="edit-research-author"
                                name="author"
                                type="text"
                                value={formData.author}
                                onChange={handleInputChange}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label htmlFor="edit-research-doi" className="mb-1 block text-sm font-medium text-gray-700">
                                DOI
                            </label>
                            <input
                                id="edit-research-doi"
                                name="doi"
                                type="text"
                                value={formData.doi}
                                onChange={handleInputChange}
                                maxLength={255}
                                placeholder="10.1234/abcd"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                Enter the DOI identifier. A doi.org URL is also accepted and saved as its identifier.
                            </p>
                        </div>

                        <div>
                            <label htmlFor="edit-research-year" className="mb-1 block text-sm font-medium text-gray-700">
                                Research Year
                            </label>
                            <select
                                id="edit-research-year"
                                name="year"
                                value={formData.year}
                                onChange={handleInputChange}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {years.map((year) => (
                                    <option key={year} value={year}>{year}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="edit-research-status" className="mb-1 block text-sm font-medium text-gray-700">
                                Status
                            </label>
                            <select
                                id="edit-research-status"
                                name="status"
                                value={formData.status}
                                onChange={handleInputChange}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="ongoing">Ongoing</option>
                                <option value="completed">Published</option>
                                <option value="planned">Planned</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="edit-research-pdf" className="mb-1 block text-sm font-medium text-gray-700">
                                Replace PDF
                            </label>
                            <input
                                id="edit-research-pdf"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={(event) => setPdfFile(event.target.files?.[0] || null)}
                                className="w-full text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-gray-100 file:px-3 file:py-2 file:text-sm file:font-medium file:text-gray-700 hover:file:bg-gray-200"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label htmlFor="edit-research-description" className="mb-1 block text-sm font-medium text-gray-700">
                                Description
                            </label>
                            <textarea
                                id="edit-research-description"
                                name="description"
                                rows={4}
                                value={formData.description}
                                onChange={handleInputChange}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleUpdate}
                title="Save Research Changes"
                message="Are you sure you want to save these changes?"
                confirmText="Save Changes"
                confirmColor="bg-blue-600 hover:bg-blue-700"
                loading={isSubmitting}
            />
        </>
    );
}
