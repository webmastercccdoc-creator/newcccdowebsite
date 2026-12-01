import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

import MainLayout from '../../../layouts/MainLayout';
import AnimatedBannerText from '../../../components/content/AnimatedBannerText';
import researchBannerImg from '../../../assets/banner/coregoals-banner.png';
import joelPotanePhoto from '../../../assets/images/JOEL_POTANE.png';
import sdg1 from '../../../assets/images/sdg1.png';
import sdg2 from '../../../assets/images/sdg2.jpg';
import sdg3 from '../../../assets/images/sdg3.png';
import sdg4 from '../../../assets/images/sdg4.png';
import sdg5 from '../../../assets/images/sdg5.jpg';
import sdg6 from '../../../assets/images/sdg6.png';
import sdg7 from '../../../assets/images/sdg7.png';
import sdg8 from '../../../assets/images/sdg8.png';
import sdg9 from '../../../assets/images/sdg9.png';
import sdg10 from '../../../assets/images/sdg10.png';
import sdg11 from '../../../assets/images/sdg11.png';
import sdg12 from '../../../assets/images/sdg12.jpg';
import sdg13 from '../../../assets/images/sdg13.png';
import sdg14 from '../../../assets/images/sdg14.png';
import sdg15 from '../../../assets/images/sdg15.png';
import sdg16 from '../../../assets/images/sdg16.png';
import sdg17 from '../../../assets/images/sdg17.png';

// ============ PDF.js worker setup ============
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
).toString();

const directorTabs = [
    { id: 'bionote', anchor: '1', label: 'Bionote' },
    { id: 'about', anchor: '2', label: 'About RITTS' },
    { id: 'general-functions', anchor: '3', label: 'General Functions' },
];

const contentTabs = [
    { id: 'faculty-research', anchor: '4', label: 'Faculty Research' },
    { id: 'rice-news', anchor: '5', label: 'RITTS News' },
];

const NEWS_PAGE_SIZE = 4;
const RESEARCH_PER_PAGE = 6;

const officeFunctions = [
    'Research policy formulation',
    'Grant and funding management',
    'Research ethics oversight',
    'Research dissemination',
    'Faculty and student support',
    'Research capability building',
];

const sdgImages = {
    1: sdg1,
    2: sdg2,
    3: sdg3,
    4: sdg4,
    5: sdg5,
    6: sdg6,
    7: sdg7,
    8: sdg8,
    9: sdg9,
    10: sdg10,
    11: sdg11,
    12: sdg12,
    13: sdg13,
    14: sdg14,
    15: sdg15,
    16: sdg16,
    17: sdg17,
};

const stripHtml = (html = '') => html.replace(/<[^>]*>/g, '').trim();

const normalizeImagePath = (value) => {
    if (!value) return '';
    if (/^https?:\/\//i.test(value) || value.startsWith('data:')) return value;
    return `/${String(value).replace(/^\/+/, '')}`;
};

const formatDate = (value) => {
    if (!value) return 'Recently';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    }).format(date);
};

// Derive a safe filename for downloads from a URL and title
const buildPdfDownloadName = (url, title) => {
    const fallback = 'research-paper.pdf';
    if (!url) return fallback;
    try {
        const pathname = new URL(url, window.location.origin).pathname;
        const last = pathname.split('/').pop() || '';
        if (last && /\.pdf$/i.test(last)) return last;
    } catch {
        // ignore malformed URLs
    }
    const slug = String(title || 'research-paper')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80);
    return `${slug || 'research-paper'}.pdf`;
};

const tabPanelVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
    },
    exit: {
        opacity: 0,
        y: -10,
        transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
    },
};

// ============ PDF Thumbnail ============
function PdfThumbnail({ fileUrl, onOpen }) {
    if (!fileUrl) {
        return (
            <div className="relative flex h-48 w-full items-center justify-center overflow-hidden rounded-md bg-gradient-to-br from-[#157d3c]/10 to-[#157d3c]/25">
                <span className="text-sm font-semibold tracking-wide text-[#157d3c]">
                    PDF
                </span>
            </div>
        );
    }

    return (
        <div className="relative h-48 w-full overflow-hidden rounded-md bg-gray-100 ring-1 ring-gray-200">
            <div
                className="h-full w-full cursor-pointer"
                onClick={onOpen}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpen?.();
                    }
                }}
                aria-label="Preview PDF"
            >
                <Document
                    file={fileUrl}
                    loading={
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                            <div className="flex animate-pulse flex-col items-center gap-2">
                                <div className="h-14 w-10 rounded-sm bg-gray-300" />
                                <span className="text-[0.6rem] font-semibold tracking-widest text-gray-400">
                                    LOADING
                                </span>
                            </div>
                        </div>
                    }
                    error={
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#157d3c]/10 to-[#157d3c]/25">
                            <span className="text-sm font-semibold tracking-wide text-[#157d3c]">
                                PDF
                            </span>
                        </div>
                    }
                >
                    <Page
                        pageNumber={1}
                        width={340}
                        renderAnnotationLayer={false}
                        renderTextLayer={false}
                    />
                </Document>
            </div>

            {/* Always-visible View PDF button overlay */}
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    onOpen?.();
                }}
                className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#157d3c] px-3.5 py-2 text-[0.7rem] font-bold uppercase tracking-wide text-white shadow-lg transition-all duration-200 hover:scale-105 hover:bg-[#0f5c2c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5c518]"
                aria-label="View PDF"
                title="View PDF"
            >
                <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6" />
                </svg>
                View PDF
            </button>
        </div>
    );
}

function DirectorProfileLinks() {
    return (
        <div className="mt-3 flex justify-center gap-3">
            <a
                href="https://orcid.org/0000-0003-0210-8149"
                target="_blank"
                rel="noreferrer"
                aria-label="ORCID profile"
                title="ORCID"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#a6ce39] transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#157d3c]"
            >
                <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[11px] font-bold tracking-tight text-white">
                    iD
                </span>
            </a>
            <a
                href="https://scholar.google.com/citations?user=nJqgrxAAAAAJ&hl=en&oi=ao"
                target="_blank"
                rel="noreferrer"
                aria-label="Google Scholar profile"
                title="Google Scholar"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#157d3c]"
            >
                <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
                    <path fill="#4285f4" d="M3 12.2 16 5l13 7.2-13 7.2L3 12.2Z" />
                    <path fill="#1a73e8" d="M8 15v6.2c0 3.2 3.6 5.8 8 5.8s8-2.6 8-5.8V15l-8 4.4L8 15Z" />
                    <path fill="#fbbc04" d="M28 13v8h2v-9.1l-2 .1Z" />
                </svg>
            </a>
            <a
                href="https://adscientificindex.com/scientist/joel-d-potane/4976407/"
                target="_blank"
                rel="noreferrer"
                aria-label="AD Scientific Index profile"
                title="AD Scientific Index"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#157d3c] text-sm font-extrabold tracking-tight text-white transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#157d3c]"
            >
                AD
            </a>
        </div>
    );
}

function DirectorTabContent({ activeTab }) {
    if (activeTab === 'bionote') {
        return (
            <div className="mx-auto max-w-3xl">
                <p className="mb-4 text-justify leading-relaxed text-gray-700">
                    <strong className="text-[#1a1a1a]">Dr. Joel D. Potane</strong> is the Director of Research, Innovation, and Technology Transfer Services (RITTS) at the City College of Cagayan de Oro. He began his career as a science teacher and mentor in science investigatory projects before joining the Department of Education, where he served as a Senior Education Program Specialist for Research and Division Science Coordinator, spearheading research capacity-building programs and science education initiatives.
                </p>
                <p className="mb-4 text-justify leading-relaxed text-gray-700">
                    He is an Associate Member of the National Research Council of the Philippines (NRCP), a Japan International Cooperation Agency (JICA) Fellow, a Fellow of the Royal Institute of Educators, Singapore, and Vice President for Division Affairs of the Academic Doctors&apos; Circle, Inc. His international engagements include JICA programs on disaster science, education, and the Sustainable Development Goals in Japan and the 2025 CommTECH Camp Insight at Institut Teknologi Sepuluh Nopember (ITS), Indonesia, where his international team received the Best Idea Award.
                </p>
                <p className="mb-4 text-justify leading-relaxed text-gray-700">
                    An active researcher and academic leader, Dr. Potane has presented research in Japan, Thailand, Indonesia, Malaysia, and the Philippines, published in peer-reviewed and indexed journals, and served as a journal reviewer and editorial board member. He currently co-leads a nationwide Teacher Education Council (TEC)-funded research project on mentorship among pre-service teachers involving teacher education institutions across the Philippines.
                </p>
                <p className="text-justify leading-relaxed text-gray-700">
                    His research teams have earned several distinctions, including four First Place Best Paper Awards in 2025 at national and international conferences and a 2026 Best Paper Award for research on climate change courseware. He is also a passer of the Career Executive Service (CES) Written Examination and the Licensure Examination for Teachers (LET). His work centers on research, science education, innovation, technology, sustainability, and research capacity building.
                </p>
            </div>
        );
    }

    if (activeTab === 'about') {
        return (
            <div className="mx-auto max-w-3xl space-y-4 text-justify leading-relaxed text-gray-700">
                <p>
                    The Research, Innovation, and Technology Transfer Services office coordinates and supports research at City College of Cagayan de Oro. RITTS works to strengthen research culture, support faculty and student scholarship, and encourage the responsible sharing of research outcomes.
                </p>
                <p>
                    The office also supports innovation and technology transfer, helping connect research knowledge with practical applications and opportunities to serve the college and its communities.
                </p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl">
            <p className="mb-6 text-justify leading-relaxed text-gray-700">
                RITTS supports institutional research coordination, grant facilitation, ethics oversight, research capability building, and the dissemination and application of scholarly work.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
                {officeFunctions.map((item, index) => (
                    <div key={item} className="flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f0f7f2] text-xs font-bold text-[#157d3c]">
                            {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="pt-1 text-sm font-semibold text-gray-700">{item}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function FacultyResearchPanel({ research, isLoading, error }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedYear, setSelectedYear] = useState('all');
    const [sortOrder, setSortOrder] = useState('newest');
    const [currentPage, setCurrentPage] = useState(1);

    // Distinct years, newest first
    const years = useMemo(
        () =>
            [...new Set(research.filter((item) => item.year).map((item) => String(item.year)))].sort((a, b) =>
                Number(b) - Number(a)
            ),
        [research]
    );

    // Filter + sort
    const filteredResearch = useMemo(() => {
        let result = [...research];

        if (searchTerm) {
            const q = searchTerm.toLowerCase();
            result = result.filter(
                (r) =>
                    r.title.toLowerCase().includes(q) ||
                    (r.author || '').toLowerCase().includes(q)
            );
        }

        if (selectedYear !== 'all') {
            result = result.filter((r) => String(r.year) === selectedYear);
        }

        result.sort((a, b) => {
            switch (sortOrder) {
                case 'newest':
                    return Number(b.year) - Number(a.year);
                case 'oldest':
                    return Number(a.year) - Number(b.year);
                case 'alphabetical':
                    return a.title.localeCompare(b.title);
                case 'alphabetical-desc':
                    return b.title.localeCompare(a.title);
                default:
                    return 0;
            }
        });

        return result;
    }, [research, searchTerm, selectedYear, sortOrder]);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedYear, sortOrder]);

    // Pagination
    const totalPages = Math.max(
        1,
        Math.ceil(filteredResearch.length / RESEARCH_PER_PAGE)
    );
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * RESEARCH_PER_PAGE;
    const paginatedResearch = filteredResearch.slice(
        startIndex,
        startIndex + RESEARCH_PER_PAGE
    );

    const getPageNumbers = () => {
        const pages = [];
        const maxVisible = 5;
        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) pages.push(i);
        } else {
            pages.push(1);
            if (safePage > 3) pages.push('...');
            const start = Math.max(2, safePage - 1);
            const end = Math.min(totalPages - 1, safePage + 1);
            for (let i = start; i <= end; i++) pages.push(i);
            if (safePage < totalPages - 2) pages.push('...');
            pages.push(totalPages);
        }
        return pages;
    };

    const goToPage = (page) => {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
    };

    return (
        <>
            {/* Header */}
            <div className="mb-6 flex flex-col gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h3 className="m-0 text-xl font-extrabold tracking-tight text-[#1a1a1a] md:text-2xl">
                        Faculty <span className="text-[#157d3c]">Research</span>
                    </h3>
                    <div className="mt-2 h-1 w-14 rounded-full bg-[#f5c518]" />
                </div>
            </div>

            {/* Search + filters + stats */}
            <div className="mb-6 flex flex-col gap-3">
                <input
                    type="text"
                    placeholder="Search research by title or author…"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    aria-label="Search faculty research"
                    className="w-full rounded-full border border-gray-200 bg-white py-3 pl-5 pr-5 text-sm text-gray-700 placeholder-gray-400 shadow-sm outline-none transition-shadow focus:border-[#157d3c] focus:ring-2 focus:ring-[#157d3c]/20"
                />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-gray-600">
                        Showing <strong>{paginatedResearch.length}</strong> of{' '}
                        <strong>{filteredResearch.length}</strong> publications
                        {totalPages > 1 && (
                            <>
                                {' '}• Page <strong>{safePage}</strong> of{' '}
                                <strong>{totalPages}</strong>
                            </>
                        )}
                    </p>

                    <div className="flex flex-wrap items-center justify-end gap-3">
                        {/* Year filter */}
                        <div className="relative">
                            <select
                                value={selectedYear}
                                onChange={(e) => setSelectedYear(e.target.value)}
                                aria-label="Filter research by year"
                                className="appearance-none rounded-md border-2 border-green-600 bg-white py-2 pl-4 pr-10 text-sm font-medium text-gray-700 shadow-sm transition-colors duration-200 hover:border-green-700 focus:border-green-700 focus:outline-none focus:ring-2 focus:ring-green-600/20"
                            >
                                <option value="all">All years</option>
                                {years.map((year) => (
                                    <option key={year} value={year}>
                                        {year}
                                    </option>
                                ))}
                            </select>
                            <svg
                                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M19 9l-7 7-7-7"
                                />
                            </svg>
                        </div>

                        {/* Sort */}
                        <div className="relative">
                            <select
                                value={sortOrder}
                                onChange={(e) => setSortOrder(e.target.value)}
                                aria-label="Sort research"
                                className="appearance-none rounded-md border border-gray-200 bg-white py-2 pl-4 pr-10 text-sm font-medium text-gray-700 shadow-sm transition-colors duration-200 hover:border-gray-300 focus:border-green-600 focus:outline-none focus:ring-2 focus:ring-green-600/20"
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="alphabetical">A – Z</option>
                                <option value="alphabetical-desc">Z – A</option>
                            </select>
                            <svg
                                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M19 9l-7 7-7-7"
                                />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Grid / Empty */}
            {isLoading ? (
                <div className="rounded-xl border border-gray-200 bg-white px-6 py-14 text-center text-sm text-gray-600" role="status">
                    Loading faculty research...
                </div>
            ) : error ? (
                <div className="rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center text-sm text-red-700" role="alert">
                    {error}
                </div>
            ) : filteredResearch.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#157d3c] bg-[#f0f7f2] px-6 py-14 text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#157d3c]">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="white"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-8 w-8"
                            aria-hidden="true"
                        >
                            <path d="M6 3h12v18H6z M9 7h6 M9 11h6 M9 15h4" />
                        </svg>
                    </div>
                    <h4 className="mb-2 text-lg font-extrabold tracking-tight text-[#1a1a1a]">
                        No research found
                    </h4>
                    <p className="max-w-md text-sm leading-relaxed text-gray-600">
                        Try adjusting your search, year, or sort criteria.
                    </p>
                    <button
                        type="button"
                        onClick={() => {
                            setSearchTerm('');
                            setSelectedYear('all');
                        }}
                        className="mt-5 rounded-lg bg-[#157d3c] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0f5c2c]"
                    >
                        Reset Filters
                    </button>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {paginatedResearch.map((item) => {
                            // Resolve links
                            const pdfUrl = item.pdf_file_url || '';
                            const doiUrl = item.doi
                                ? /^https?:\/\//i.test(item.doi)
                                    ? item.doi
                                    : `https://doi.org/${item.doi}`
                                : '';
                            const researchUrl = doiUrl || pdfUrl;
                            const pdfDownloadName = buildPdfDownloadName(pdfUrl, item.title);

                            return (
                                <article
                                    key={item.id}
                                    className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#157d3c]/40 hover:shadow-xl"
                                >
                                    {/* Left accent spine */}
                                    <span className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#157d3c] to-[#f5c518]" />

                                    {/* Thumbnail framed like a document */}
                                    <div className="bg-[#f7faf8] px-5 pt-5">
                                        <div className="relative overflow-hidden rounded-md shadow-md ring-1 ring-gray-200">
                                            <PdfThumbnail
                                                fileUrl={pdfUrl}
                                                onOpen={() => {
                                                    if (pdfUrl)
                                                        window.open(
                                                            pdfUrl,
                                                            '_blank',
                                                            'noopener,noreferrer'
                                                        );
                                                }}
                                            />
                                        </div>
                                    </div>

                                    {/* Body */}
                                    <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
                                        {/* Meta row: year + type badge */}
                                        <div className="mb-3 flex items-center gap-2">
                                            {item.year && (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-[#157d3c] px-2.5 py-0.5 text-[0.7rem] font-bold uppercase tracking-wider text-white">
                                                    {item.year}
                                                </span>
                                            )}
                                            <span className="inline-flex items-center gap-1 rounded-full border border-[#f5c518] bg-[#fffbe6] px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-[#7a5c00]">
                                                Research
                                            </span>
                                        </div>

                                        {/* Title */}
                                        <h4 className="mb-3 line-clamp-3 text-lg font-bold leading-snug text-[#1a1a1a] transition-colors group-hover:text-[#157d3c]">
                                            {item.title}
                                        </h4>

                                        {/* Author */}
                                        <div className="mb-3 flex items-start gap-2 text-sm">
                                            <svg
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                className="mt-0.5 h-4 w-4 shrink-0 text-[#157d3c]"
                                                aria-hidden="true"
                                            >
                                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                                <circle cx="12" cy="7" r="4" />
                                            </svg>
                                            <span className="line-clamp-2 font-medium text-gray-700">
                                                {item.author || 'Author not listed'}
                                            </span>
                                        </div>

                                        {/* DOI citation block */}
                                        {item.doi && (
                                            <div className="mt-auto rounded-md border border-dashed border-gray-200 bg-gray-50 px-3 py-2">
                                                <p className="text-[0.65rem] font-bold uppercase tracking-widest text-gray-500">
                                                    DOI
                                                </p>
                                                <p className="break-all text-xs font-medium text-gray-700">
                                                    {item.doi}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Footer buttons */}
                                    {(pdfUrl || researchUrl) && (
                                        <div className="flex flex-wrap gap-2 border-t border-gray-100 bg-gray-50/60 px-5 py-3">
                                            {/* View Research (primary) */}
                                            {researchUrl ? (
                                                <a
                                                    href={researchUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex min-w-[8rem] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#157d3c] px-3 py-2 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#0f5c2c]"
                                                >
                                                    View Research
                                                </a>
                                            ) : null}

                                            {/* Download PDF (beside View Research) */}
                                            {pdfUrl ? (
                                                <a
                                                    href={pdfUrl}
                                                    download={pdfDownloadName}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex min-w-[8rem] flex-1 items-center justify-center gap-1.5 rounded-lg border-2 border-[#157d3c] bg-white px-3 py-2 text-xs font-bold uppercase tracking-wide text-[#157d3c] transition-colors hover:bg-[#157d3c] hover:text-white"
                                                    aria-label={`Download PDF for ${item.title}`}
                                                    title="Download PDF"
                                                >
                                                    <svg
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    >
                                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                                        <polyline points="7 10 12 15 17 10" />
                                                        <line x1="12" y1="15" x2="12" y2="3" />
                                                    </svg>
                                                    Download PDF
                                                </a>
                                            ) : null}
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => goToPage(safePage - 1)}
                                disabled={safePage === 1}
                                className="rounded-lg border-2 border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition-colors hover:border-[#157d3c] hover:text-[#157d3c] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                ← Prev
                            </button>

                            {getPageNumbers().map((page, idx) =>
                                page === '...' ? (
                                    <span
                                        key={`e-${idx}`}
                                        className="select-none px-2 text-gray-400"
                                    >
                                        …
                                    </span>
                                ) : (
                                    <button
                                        key={page}
                                        type="button"
                                        onClick={() => goToPage(page)}
                                        className={`h-10 min-w-[40px] rounded-lg border-2 px-3 text-sm font-semibold transition-colors ${
                                            page === safePage
                                                ? 'border-[#157d3c] bg-[#157d3c] text-white shadow-sm'
                                                : 'border-gray-200 bg-white text-gray-700 hover:border-[#157d3c] hover:text-[#157d3c]'
                                        }`}
                                    >
                                        {page}
                                    </button>
                                )
                            )}

                            <button
                                type="button"
                                onClick={() => goToPage(safePage + 1)}
                                disabled={safePage === totalPages}
                                className="rounded-lg border-2 border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition-colors hover:border-[#157d3c] hover:text-[#157d3c] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next →
                            </button>
                        </div>
                    )}
                </>
            )}
        </>
    );
}

function RiceNewsPanel({ articles, isLoading, error, currentPage, onPageChange }) {
    const pageCount = Math.ceil(articles.length / NEWS_PAGE_SIZE);
    const firstPage = Math.max(1, Math.min(currentPage - 2, pageCount - 4));
    const pageNumbers = Array.from(
        { length: Math.max(0, Math.min(pageCount, firstPage + 4) - firstPage + 1) },
        (_, index) => firstPage + index
    );
    const paginatedArticles = articles.slice(
        (currentPage - 1) * NEWS_PAGE_SIZE,
        currentPage * NEWS_PAGE_SIZE
    );

    return (
        <>
            <h3 className="m-0 mb-2 text-xl font-extrabold tracking-tight text-[#1a1a1a] md:text-2xl">
                RITTS <span className="text-[#157d3c]">News &amp; Updates</span>
            </h3>
            <div className="mb-6 h-1 w-14 rounded-full bg-[#f5c518]" />

            {isLoading ? (
                <div role="status" className="flex items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-sm text-gray-600">
                    Loading RITTS news...
                </div>
            ) : error ? (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center text-sm text-red-700">
                    {error}
                </div>
            ) : articles.length === 0 ? (
                <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-10 text-center text-sm text-gray-600">
                    No RITTS news articles are available at the moment.
                </div>
            ) : (
                <>
                    <div className="space-y-6">
                    {paginatedArticles.map((article) => {
                        const excerpt = stripHtml(article.content || '');
                        const imageUrl = normalizeImagePath(article.image_path || article.image || article.image_url);
                        const sdgNumbers = Array.isArray(article.sdg_numbers)
                            ? article.sdg_numbers
                            : typeof article.sdg_numbers === 'string' && article.sdg_numbers
                                ? article.sdg_numbers
                                    .split(',')
                                    .map((value) => Number(value.trim()))
                                    .filter((value) => !Number.isNaN(value))
                                : [];

                        return (
                            <article
                                key={article.id}
                                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md"
                            >
                                <div className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:p-5">
                                    {imageUrl && (
                                        <a href={`/news/${article.id}`} className="block w-full shrink-0 overflow-hidden rounded-xl md:w-52">
                                            <img
                                                src={imageUrl}
                                                alt={article.title || 'RITTS news article'}
                                                className="h-32 w-full object-cover transition-transform duration-300 hover:scale-[1.02] md:h-28 md:w-52"
                                                onError={(event) => {
                                                    event.currentTarget.style.display = 'none';
                                                }}
                                            />
                                        </a>
                                    )}

                                    <div className="flex-1">
                                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded-full bg-[#e6f2ea] px-2.5 py-1 font-medium text-[#157d3c]">RITTS</span>
                                                <span>{formatDate(article.date)}</span>
                                            </div>
                                            {sdgNumbers.length > 0 && (
                                                <div className="flex flex-wrap items-center gap-2">
                                                    {sdgNumbers.slice(0, 2).map((sdgNumber) => sdgImages[sdgNumber] && (
                                                        <img
                                                            key={`${article.id}-sdg-${sdgNumber}`}
                                                            src={sdgImages[sdgNumber]}
                                                            alt={`Sustainable Development Goal ${sdgNumber}`}
                                                            title={`SDG ${sdgNumber}`}
                                                            className="h-9 w-9 rounded-md border border-gray-200 object-cover shadow-sm"
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                        <h4 className="mb-2 text-lg font-bold text-[#1a1a1a]">{article.title}</h4>
                                        <p className="line-clamp-3 text-sm leading-relaxed text-gray-700">
                                            {excerpt.length > 180 ? `${excerpt.slice(0, 180)}...` : excerpt}
                                        </p>
                                        <a
                                            href={`/news/${article.id}`}
                                            className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#157d3c] transition-colors hover:text-[#0f5c2c]"
                                        >
                                            Read more
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                                                <path d="M5 12h14" />
                                                <path d="m12 5 7 7-7 7" />
                                            </svg>
                                        </a>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                    </div>
                    {pageCount > 1 && (
                        <div className="mt-7 flex flex-col items-center justify-between gap-4 border-t border-gray-200 pt-5 sm:flex-row">
                            <p className="m-0 text-xs text-gray-500" aria-live="polite">
                                Showing {(currentPage - 1) * NEWS_PAGE_SIZE + 1}–{Math.min(currentPage * NEWS_PAGE_SIZE, articles.length)} of {articles.length} articles
                            </p>
                            <nav aria-label="RITTS news pagination" className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => onPageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className="rounded-md px-3 py-2 text-sm font-semibold text-[#157d3c] transition-colors hover:bg-[#f0f7f2] disabled:cursor-not-allowed disabled:text-gray-400"
                                >
                                    Previous
                                </button>
                                {pageNumbers.map((pageNumber) => (
                                    <button
                                        key={pageNumber}
                                        type="button"
                                        onClick={() => onPageChange(pageNumber)}
                                        aria-label={`Go to news page ${pageNumber}`}
                                        aria-current={pageNumber === currentPage ? 'page' : undefined}
                                        className={`h-9 min-w-9 rounded-md px-2 text-sm font-bold transition-colors ${
                                            pageNumber === currentPage
                                                ? 'bg-[#157d3c] text-white'
                                                : 'text-gray-600 hover:bg-[#f0f7f2] hover:text-[#157d3c]'
                                        }`}
                                    >
                                        {pageNumber}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => onPageChange(currentPage + 1)}
                                    disabled={currentPage === pageCount}
                                    className="rounded-md px-3 py-2 text-sm font-semibold text-[#157d3c] transition-colors hover:bg-[#f0f7f2] disabled:cursor-not-allowed disabled:text-gray-400"
                                >
                                    Next
                                </button>
                            </nav>
                        </div>
                    )}
                </>
            )}
        </>
    );
}

export default function ResearchInnovationTechnologyTransfer() {
    const [activeDirectorTab, setActiveDirectorTab] = useState(directorTabs[0].id);
    const [activeContentTab, setActiveContentTab] = useState(contentTabs[0].id);
    const [facultyResearch, setFacultyResearch] = useState([]);
    const [isLoadingFacultyResearch, setIsLoadingFacultyResearch] = useState(true);
    const [facultyResearchError, setFacultyResearchError] = useState('');
    const [riceNews, setRiceNews] = useState([]);
    const [riceNewsPage, setRiceNewsPage] = useState(1);
    const [isLoadingRiceNews, setIsLoadingRiceNews] = useState(true);
    const [riceNewsError, setRiceNewsError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        const loadFacultyResearch = async () => {
            try {
                const response = await fetch('/api/research', {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error(`Research request failed: ${response.status}`);
                }

                const records = await response.json();
                if (!Array.isArray(records)) {
                    throw new Error('Research response was not a list.');
                }

                setFacultyResearch(records);
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('Failed to load faculty research:', error);
                    setFacultyResearchError('Research could not be loaded. Please try again later.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoadingFacultyResearch(false);
                }
            }
        };

        loadFacultyResearch();
        return () => controller.abort();
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        const loadRiceNews = async () => {
            try {
                const response = await fetch('/api/news?department=RICE', {
                    headers: { Accept: 'application/json' },
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error(`RITTS news request failed: ${response.status}`);
                }

                const articles = await response.json();
                if (!Array.isArray(articles)) {
                    throw new Error('RICE news response was not a list.');
                }

                setRiceNews(articles);
                setRiceNewsPage(1);
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('Failed to load RITTS news:', error);
                    setRiceNewsError('News could not be loaded. Please try again later.');
                }
            } finally {
                if (!controller.signal.aborted) {
                    setIsLoadingRiceNews(false);
                }
            }
        };

        loadRiceNews();
        return () => controller.abort();
    }, []);

    useEffect(() => {
        let scrollTimeout;

        const goToHash = () => {
            const hash = window.location.hash.slice(1);
            const directorTab = directorTabs.find((tab) => tab.anchor === hash);
            const contentTab = contentTabs.find((tab) => tab.anchor === hash);
            let panelId;

            if (directorTab) {
                setActiveDirectorTab(directorTab.id);
                panelId = `director-panel-${directorTab.id}`;
            } else if (contentTab) {
                setActiveContentTab(contentTab.id);
                panelId = `content-panel-${contentTab.id}`;
            } else {
                return;
            }

            window.clearTimeout(scrollTimeout);
            scrollTimeout = window.setTimeout(() => {
                document.getElementById(panelId)?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                });
            }, 400);
        };

        goToHash();
        window.addEventListener('hashchange', goToHash);

        return () => {
            window.clearTimeout(scrollTimeout);
            window.removeEventListener('hashchange', goToHash);
        };
    }, []);

    return (
        <MainLayout
            maxWidth="full"
            containerClassName="px-0"
            mainClassName="py-0"
            className="overflow-hidden pb-0"
        >
            <div
                className="relative flex min-h-[350px] w-full items-center justify-center bg-cover bg-center bg-no-repeat shadow-lg md:min-h-[450px] lg:min-h-[550px]"
                style={{ backgroundImage: `url('${researchBannerImg}')` }}
            >
                <div className="absolute inset-0 bg-black/50" />
                <AnimatedBannerText
                    title="Research, Innovation, and Technology Transfer Services"
                    description="Supporting research coordination, innovation, and technology transfer at City College of Cagayan de Oro."
                />
            </div>

            <div className="mx-auto w-full max-w-[1600px] px-6 py-14 sm:px-10 md:py-20 lg:px-16 xl:px-20">
                <motion.div
                    className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-xl"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                >
                    <div className="flex flex-col items-start gap-10 p-8 md:flex-row md:p-10 lg:gap-14 lg:p-14">
                        <div className="mx-auto flex w-full shrink-0 flex-col gap-8 md:mx-0 md:w-80 lg:w-96">
                            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                                <div className="flex aspect-[4/5] w-full items-center justify-center bg-white p-2">
                                    <img
                                        src={joelPotanePhoto}
                                        alt="Dr. Joel D. Potane"
                                        className="h-full w-full object-contain"
                                    />
                                </div>
                                <div className="border-t-4 border-[#f5c518] bg-white px-4 py-4 text-center">
                                    <p className="m-0 text-sm font-bold uppercase tracking-wide text-[#157d3c] sm:text-base md:text-lg">
                                        Dr. Joel D. Potane
                                    </p>
                                    <p className="mt-1 text-xs font-semibold leading-tight text-[#1a1a1a] sm:text-sm md:text-base">
                                        Director of Research, Innovation, and Technology Transfer Services
                                    </p>
                                    <DirectorProfileLinks />
                                </div>
                            </div>

                            <div className="rounded-xl border border-[#157d3c] bg-[#157d3c] p-6 shadow-sm">
                                <div className="mb-5 flex flex-col items-start text-left">
                                    <h3 className="m-0 text-lg font-extrabold tracking-tight text-white">
                                        Contact <span className="text-[#f5c518]">Us</span>
                                    </h3>
                                    <div className="mt-2 h-1 w-12 rounded-full bg-[#f5c518]" />
                                </div>
                                <ul className="space-y-3.5 text-sm text-white">
                                    <li className="flex items-start gap-2.5">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="#f5c518" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true">
                                            <rect width="20" height="16" x="2" y="4" rx="2" />
                                            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                                        </svg>
                                        <span>
                                            <strong>Email: </strong>
                                            <a href="mailto:cccdoofficeofresearch@gmail.com" className="break-all underline decoration-white/60 underline-offset-2 hover:text-[#f5c518]">
                                                cccdoofficeofresearch@gmail.com
                                            </a>
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <svg viewBox="0 0 24 24" fill="none" stroke="#f5c518" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true">
                                            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                                        </svg>
                                        <span>
                                            <strong>Messenger: </strong>
                                            <a href="https://m.me/519668507885653" target="_blank" rel="noreferrer" className="underline decoration-white/60 underline-offset-2 hover:text-[#f5c518]">
                                                Research, Innovation &amp; Technology Transfer - City College CDO
                                            </a>
                                        </span>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="min-w-0 w-full flex-1">
                            <div className="-mx-8 -mt-8 mb-8 border-b border-gray-200 bg-[#f0f7f2] md:-mx-10 md:-mt-10 lg:-mx-14 lg:-mt-14">
                                <div role="tablist" aria-label="Director information tabs" className="flex w-full items-stretch overflow-x-auto">
                                    {directorTabs.map((tab) => {
                                        const isActive = activeDirectorTab === tab.id;
                                        return (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                role="tab"
                                                id={`director-tab-${tab.id}`}
                                                aria-label={`Section ${tab.anchor.padStart(2, '0')}: ${tab.label}`}
                                                aria-selected={isActive}
                                                aria-controls={`director-panel-${tab.id}`}
                                                onClick={() => {
                                                    window.location.hash = tab.anchor;
                                                }}
                                                className={`relative flex-1 shrink-0 whitespace-nowrap px-6 py-5 text-sm font-semibold tracking-wide transition-colors duration-200 focus:outline-none ${
                                                    isActive
                                                        ? 'bg-[#157d3c] text-white'
                                                        : 'bg-transparent text-gray-600 hover:bg-[#f5c518] hover:text-[#1a1a1a]'
                                                }`}
                                            >
                                                <span>{tab.label}</span>
                                                {isActive && (
                                                    <motion.span
                                                        layoutId="activeResearchDirectorTab"
                                                        className="absolute bottom-0 left-0 right-0 h-1 rounded-t-full bg-[#f5c518]"
                                                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeDirectorTab}
                                    role="tabpanel"
                                    id={`director-panel-${activeDirectorTab}`}
                                    aria-labelledby={`director-tab-${activeDirectorTab}`}
                                    className="scroll-mt-24"
                                    variants={tabPanelVariants}
                                    initial="hidden"
                                    animate="visible"
                                    exit="exit"
                                >
                                    <h2 className="m-0 mb-4 text-center text-2xl font-extrabold tracking-tight text-[#1a1a1a] md:text-3xl">
                                        {activeDirectorTab === 'bionote' && <>Bio <span className="text-[#157d3c]">Note</span></>}
                                        {activeDirectorTab === 'about' && <>About <span className="text-[#157d3c]">RITTS</span></>}
                                        {activeDirectorTab === 'general-functions' && <>General <span className="text-[#157d3c]">Functions</span></>}
                                    </h2>
                                    <div className="mx-auto mb-6 h-1 w-16 rounded-full bg-[#f5c518]" />
                                    <DirectorTabContent activeTab={activeDirectorTab} />
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    className="mt-14 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg md:mt-20"
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                    <div className="border-b border-gray-200 bg-[#f0f7f2]">
                        <div
                            role="tablist"
                            aria-label="Faculty research and RITTS news"
                            className="flex w-full items-stretch overflow-x-auto"
                        >
                            {contentTabs.map((tab) => {
                                const isActive = activeContentTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        role="tab"
                                        id={`content-tab-${tab.id}`}
                                        aria-label={`Section ${tab.anchor.padStart(2, '0')}: ${tab.label}`}
                                        aria-selected={isActive}
                                        aria-controls={`content-panel-${tab.id}`}
                                        onClick={() => {
                                            window.location.hash = tab.anchor;
                                        }}
                                        className={`relative flex-1 shrink-0 whitespace-nowrap px-6 py-5 text-sm font-semibold tracking-wide transition-colors duration-200 focus:outline-none ${
                                            isActive
                                                ? 'bg-[#157d3c] text-white'
                                                : 'bg-transparent text-gray-600 hover:bg-[#f5c518] hover:text-[#1a1a1a]'
                                        }`}
                                    >
                                        <span>{tab.label}</span>
                                        {isActive && (
                                            <motion.span
                                                layoutId="activeResearchContentTab"
                                                className="absolute bottom-0 left-0 right-0 h-1 rounded-t-full bg-[#f5c518]"
                                                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="min-h-[260px] p-6 sm:p-8 lg:p-14">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeContentTab}
                                role="tabpanel"
                                id={`content-panel-${activeContentTab}`}
                                aria-labelledby={`content-tab-${activeContentTab}`}
                                className="scroll-mt-24"
                                variants={tabPanelVariants}
                                initial="hidden"
                                animate="visible"
                                exit="exit"
                            >
                                {activeContentTab === 'faculty-research' ? (
                                    <FacultyResearchPanel
                                        research={facultyResearch}
                                        isLoading={isLoadingFacultyResearch}
                                        error={facultyResearchError}
                                    />
                                ) : (
                                    <RiceNewsPanel
                                        articles={riceNews}
                                        isLoading={isLoadingRiceNews}
                                        error={riceNewsError}
                                        currentPage={riceNewsPage}
                                        onPageChange={setRiceNewsPage}
                                    />
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </MainLayout>
    );
}   