import { useState, useEffect } from 'react';
import Modal from '@/components/admin/Modal';
import { ConfirmModal } from '@/components/admin/Modal';
import axios from 'axios';

export default function ParticipantsModal({
    isOpen,
    onClose,
    event,
    participants = [],
    stats,
    isLoading,
    onAddParticipant,
    onRemoveParticipant,
    onUpdateStatus,
    onExport,
    hasPermission,
    eventId
}) {
    const [newParticipant, setNewParticipant] = useState({
        name: '',
        email: '',
        department: '',
        course: '',
        role: 'participant',
        status: 'registered',
        phone: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
    const [participantToRemove, setParticipantToRemove] = useState(null);
    const [editingParticipantId, setEditingParticipantId] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [openDropdownId, setOpenDropdownId] = useState(null);
    
    // Search state
    const [searchQuery, setSearchQuery] = useState('');

    // Department options
    const departments = [
        { value: 'COE', label: 'College of Education (COE)' },
        { value: 'CAS', label: 'College of Arts and Sciences (CAS)' },
        { value: 'CBM', label: 'College of Business and Management (CBM)' },
        { value: 'TSTI', label: 'Technical Skills and Technology Institute (TSTI)' },
        { value: 'NONE', label: 'None / Not Applicable' },
    ];

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = () => setOpenDropdownId(null);
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    // Reset form when modal closes
    useEffect(() => {
        if (!isOpen) {
            resetForm();
            setSearchQuery('');
        }
    }, [isOpen]);

    const resetForm = () => {
        setNewParticipant({
            name: '',
            email: '',
            department: '',
            course: '',
            role: 'participant',
            status: 'registered',
            phone: '',
        });
        setIsEditing(false);
        setEditingParticipantId(null);
        setOpenDropdownId(null);
    };

    const handleEditParticipant = (participant) => {
        setNewParticipant({
            name: participant.name || '',
            email: participant.email || '',
            department: participant.department || '',
            course: participant.course || '',
            role: participant.role || 'participant',
            status: participant.status || 'registered',
            phone: participant.phone || '',
        });
        setEditingParticipantId(participant.id);
        setIsEditing(true);
        setOpenDropdownId(null);
        
        // Scroll to form on mobile
        if (window.innerWidth < 1024) {
            document.querySelector('.participant-form')?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        const participantData = {
            name: newParticipant.name,
            email: newParticipant.email,
            department: newParticipant.department === 'NONE' ? '' : newParticipant.department,
            course: newParticipant.course,
            role: newParticipant.role,
            status: newParticipant.status,
            phone: newParticipant.phone,
        };

        try {
            let success;
            if (isEditing && editingParticipantId) {
                const response = await axios.put(
                    `/admin/events/${eventId}/participants/${editingParticipantId}`,
                    participantData
                );
                success = response.status === 200 && response.data?.success;
                if (success) {
                    alert('Participant updated successfully.');
                    if (onAddParticipant) {
                        await onAddParticipant(participantData, true);
                    }
                }
            } else {
                success = await onAddParticipant(participantData);
            }

            if (success) {
                resetForm();
            }
        } catch (error) {
            console.error('Error saving participant:', error);
            alert(error.response?.data?.message || 'Failed to save participant');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleQuickStatusUpdate = async (participantId, newStatus) => {
        setOpenDropdownId(null);
        await onUpdateStatus(participantId, newStatus);
    };

    const handleCopyEmail = (email) => {
        if (!email) return;
        navigator.clipboard.writeText(email);
        alert('Email copied to clipboard!');
        setOpenDropdownId(null);
    };

    const handleRemoveClick = (participant) => {
        setOpenDropdownId(null);
        setParticipantToRemove(participant);
        setShowRemoveConfirm(true);
    };

    const confirmRemove = async () => {
        if (participantToRemove) {
            await onRemoveParticipant(participantToRemove.id);
            setShowRemoveConfirm(false);
            setParticipantToRemove(null);
            if (editingParticipantId === participantToRemove.id) {
                resetForm();
            }
        }
    };

    const handleCancelEdit = () => {
        resetForm();
    };

    const getStatusBadge = (status) => {
        if (status === 'confirmed' || status === 'attended') {
            return (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#e6f4ea] px-2.5 py-1 text-xs font-medium text-[#1e8e3e]">
                    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    {status === 'confirmed' ? 'Confirmed' : 'Attended'}
                </span>
            );
        } else if (status === 'no_show') {
            return (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700">
                    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                    No Show
                </span>
            );
        } else {
            return (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-yellow-50 px-2.5 py-1 text-xs font-medium text-yellow-700">
                    <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                    </svg>
                    Registered
                </span>
            );
        }
    };

    const getRoleBadge = (role) => {
        const styles = {
            'participant': 'bg-gray-100 text-gray-700',
            'speaker': 'bg-purple-50 text-purple-700',
            'organizer': 'bg-orange-50 text-orange-700',
            'attendee': 'bg-blue-50 text-blue-700'
        };
        return (
            <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ${styles[role] || styles.participant}`}>
                {role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Participant'}
            </span>
        );
    };

    // Filter participants based on search
    const participantsList = Array.isArray(participants) ? participants.filter(p => 
        p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.department?.toLowerCase().includes(searchQuery.toLowerCase())
    ) : [];

    return (
        <>
            <Modal isOpen={isOpen} onClose={onClose} size="full">
                <div className="flex flex-col h-[90vh] bg-gray-50/50">
                    
                    {/* Header */}
                    <div className="bg-white px-6 py-4 border-b border-gray-200 flex-shrink-0">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900">
                                    {event?.title || 'Event Participants'}
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">Manage attendees and their statuses</p>
                            </div>
                            <div className="flex items-center gap-2">
                                {(event?.id || eventId) && (
                                    <button
                                        onClick={() => window.open(`/events/${event?.id || eventId}`, '_blank', 'noopener,noreferrer')}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                        View Event
                                    </button>
                                )}
                                {hasPermission && onExport && (
                                    <button
                                        onClick={onExport}
                                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2c3e50] px-3 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-gray-800"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                        </svg>
                                        Export CSV
                                    </button>
                                )}
                                <button onClick={onClose} className="ml-2 text-gray-400 hover:text-gray-600">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        
                        {/* Stats Bar */}
                        {stats && (
                            <div className="flex gap-6 mt-4">
                                <div className="flex flex-col">
                                    <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Total</span>
                                    <span className="text-lg font-bold text-gray-900">{stats.total || 0}</span>
                                </div>
                                <div className="w-px bg-gray-200"></div>
                                <div className="flex flex-col">
                                    <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Registered</span>
                                    <span className="text-lg font-bold text-yellow-600">{stats.registered || 0}</span>
                                </div>
                                <div className="w-px bg-gray-200"></div>
                                <div className="flex flex-col">
                                    <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Confirmed</span>
                                    <span className="text-lg font-bold text-emerald-600">{stats.confirmed || 0}</span>
                                </div>
                                <div className="w-px bg-gray-200"></div>
                                <div className="flex flex-col">
                                    <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Attended</span>
                                    <span className="text-lg font-bold text-blue-600">{stats.attended || 0}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Main Content Split Layout */}
                    <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
                        
                        {/* Left Side: Add/Edit Form (SWAPPED - was on right) */}
                        {hasPermission && (
                            <div className="w-full lg:w-[400px] bg-gray-50 flex-shrink-0 overflow-y-auto participant-form border-b lg:border-b-0 lg:border-r border-gray-200">
                                <form onSubmit={handleSubmit} className="p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-lg font-bold text-gray-900">
                                            {isEditing ? 'Edit Participant' : 'Add Participant'}
                                        </h3>
                                        {isEditing && (
                                            <button
                                                type="button"
                                                onClick={handleCancelEdit}
                                                className="text-xs font-medium text-gray-500 hover:text-gray-700 bg-gray-200 px-2 py-1 rounded"
                                            >
                                                Cancel Edit
                                            </button>
                                        )}
                                    </div>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Full Name *</label>
                                            <input
                                                type="text"
                                                required
                                                value={newParticipant.name}
                                                onChange={(e) => setNewParticipant({...newParticipant, name: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                                                placeholder="John Doe"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Email Address</label>
                                            <input
                                                type="email"
                                                value={newParticipant.email}
                                                onChange={(e) => setNewParticipant({...newParticipant, email: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                                                placeholder="john@example.com"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Phone Number</label>
                                            <input
                                                type="text"
                                                value={newParticipant.phone}
                                                onChange={(e) => setNewParticipant({...newParticipant, phone: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                                                placeholder="09123456789"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Department</label>
                                            <select
                                                value={newParticipant.department}
                                                onChange={(e) => setNewParticipant({...newParticipant, department: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none bg-white"
                                            >
                                                <option value="">Select Department</option>
                                                {departments.map((dept) => (
                                                    <option key={dept.value} value={dept.value}>
                                                        {dept.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Course / Program</label>
                                            <input
                                                type="text"
                                                value={newParticipant.course}
                                                onChange={(e) => setNewParticipant({...newParticipant, course: e.target.value})}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                                                placeholder="e.g., BSIT, BSA, BEEd"
                                            />
                                        </div>
                                        
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Role</label>
                                                <select
                                                    value={newParticipant.role}
                                                    onChange={(e) => setNewParticipant({...newParticipant, role: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                                                >
                                                    <option value="participant">Participant</option>
                                                    <option value="speaker">Speaker</option>
                                                    <option value="organizer">Organizer</option>
                                                    <option value="attendee">Attendee</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">Status</label>
                                                <select
                                                    value={newParticipant.status}
                                                    onChange={(e) => setNewParticipant({...newParticipant, status: e.target.value})}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                                                >
                                                    <option value="registered">Registered</option>
                                                    <option value="confirmed">Confirmed</option>
                                                    <option value="attended">Attended</option>
                                                    <option value="no_show">No Show</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-6">
                                        <button
                                            type="submit"
                                            disabled={isSubmitting || !newParticipant.name.trim()}
                                            className={`w-full px-4 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-white shadow-sm ${
                                                isEditing 
                                                    ? 'bg-blue-600 hover:bg-blue-700' 
                                                    : 'bg-[#2c3e50] hover:bg-gray-800'
                                            }`}
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    {isEditing ? 'Updating...' : 'Adding...'}
                                                </>
                                            ) : (
                                                isEditing ? 'Update Participant' : 'Add Participant'
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Right Side: Participants Table (SWAPPED - was on left) */}
                        <div className="flex-1 flex flex-col overflow-hidden bg-white">
                            
                            {/* Table Toolbar / Search */}
                            <div className="p-4 border-b border-gray-200 bg-white">
                                <div className="relative w-full max-w-sm">
                                    <svg 
                                        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                                        fill="none" 
                                        stroke="currentColor" 
                                        viewBox="0 0 24 24"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    <input
                                        type="text"
                                        placeholder="Search participants by name, email, or department..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none text-sm bg-gray-50 focus:bg-white"
                                    />
                                </div>
                            </div>

                            <div className="flex-1 overflow-auto">
                                {isLoading ? (
                                    <div className="flex justify-center items-center h-full">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                                    </div>
                                ) : participantsList.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full text-gray-500 p-8">
                                        <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                        </svg>
                                        <p className="text-lg font-medium text-gray-900">No participants found</p>
                                        <p className="text-sm mt-1">Try adjusting your search or add a new participant.</p>
                                    </div>
                                ) : (
                                    <table className="w-full text-left border-collapse">
                                        <thead className="bg-[#f8f9fa] sticky top-0 z-10 border-b border-gray-200">
                                            <tr>
                                                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                                                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</th>
                                                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Role / Dept</th>
                                                <th className="px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                            {participantsList.map((participant, index) => (
                                                <tr 
                                                    key={participant.id || index} 
                                                    className={`transition-colors hover:bg-gray-50 bg-white ${editingParticipantId === participant.id ? 'bg-blue-50/50' : ''}`}
                                                >
                                                    <td className="px-4 py-3">
                                                        <div className="font-medium text-sm text-gray-900">{participant.name || 'Unknown'}</div>
                                                        <div className="text-xs text-gray-500">{participant.course || 'No course specified'}</div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="text-sm text-gray-600">{participant.email || '—'}</div>
                                                        <div className="text-xs text-gray-500">{participant.phone || '—'}</div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex flex-col items-start gap-1">
                                                            {getRoleBadge(participant.role)}
                                                            <span className="text-xs text-gray-500">{participant.department || 'No Dept'}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        {getStatusBadge(participant.status)}
                                                    </td>
                                                    <td className="px-4 py-3 text-center">
                                                        <div className="relative inline-block text-left">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setOpenDropdownId(openDropdownId === participant.id ? null : participant.id);
                                                                }}
                                                                className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white p-1.5 text-gray-500 shadow-sm transition-colors hover:bg-gray-50 hover:text-gray-900"
                                                            >
                                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />
                                                                </svg>
                                                            </button>

                                                            {/* Expanded Dropdown Menu */}
                                                            {openDropdownId === participant.id && (
                                                                <div 
                                                                    className="absolute right-0 mt-1 w-52 rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 z-50 focus:outline-none"
                                                                    onClick={(e) => e.stopPropagation()}
                                                                >
                                                                    <div className="py-1" role="menu">
                                                                        
                                                                        {/* Edit Details */}
                                                                        <button
                                                                            onClick={() => handleEditParticipant(participant)}
                                                                            className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                                                            role="menuitem"
                                                                        >
                                                                            <svg className="mr-3 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                                            </svg>
                                                                            Edit Details
                                                                        </button>

                                                                        {/* Copy Email */}
                                                                        {participant.email && (
                                                                            <button
                                                                                onClick={() => handleCopyEmail(participant.email)}
                                                                                className="flex w-full items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                                                                role="menuitem"
                                                                            >
                                                                                <svg className="mr-3 h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                                                                                </svg>
                                                                                Copy Email
                                                                            </button>
                                                                        )}

                                                                        <div className="border-t border-gray-100 my-1"></div>
                                                                        
                                                                        {/* Quick Status Updates */}
                                                                        <div className="px-3 py-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">Set Status</div>
                                                                        {['registered', 'confirmed', 'attended', 'no_show'].map((statusOption) => (
                                                                            <button
                                                                                key={statusOption}
                                                                                onClick={() => handleQuickStatusUpdate(participant.id, statusOption)}
                                                                                className={`flex w-full items-center px-4 py-1.5 text-sm ${participant.status === statusOption ? 'bg-blue-50 font-medium text-blue-700' : 'text-gray-700 hover:bg-gray-100'}`}
                                                                                role="menuitem"
                                                                            >
                                                                                <span className="w-4 flex justify-center mr-2">
                                                                                    {participant.status === statusOption ? (
                                                                                        <svg className="h-4 w-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                                                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                                                        </svg>
                                                                                    ) : (
                                                                                        <div className="h-1.5 w-1.5 rounded-full bg-gray-300"></div>
                                                                                    )}
                                                                                </span>
                                                                                {statusOption === 'no_show' ? 'No Show' : statusOption.charAt(0).toUpperCase() + statusOption.slice(1)}
                                                                            </button>
                                                                        ))}

                                                                        <div className="border-t border-gray-100 my-1"></div>
                                                                        
                                                                        {/* Remove */}
                                                                        <button
                                                                            onClick={() => handleRemoveClick(participant)}
                                                                            className="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                                                                            role="menuitem"
                                                                        >
                                                                            <svg className="mr-3 h-4 w-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                            </svg>
                                                                            Remove Participant
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                            
                            {/* Table Footer */}
                            <div className="bg-gray-50 border-t border-gray-200 px-4 py-3 text-sm text-gray-500 flex justify-between items-center">
                                <span>
                                    Showing <span className="font-medium text-gray-900">{participantsList.length}</span> participant{participantsList.length !== 1 ? 's' : ''}
                                </span>
                                {searchQuery && (
                                    <span className="text-xs">
                                        Filtered by "<span className="font-medium text-gray-800">{searchQuery}</span>"
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </Modal>

            {/* Remove Confirmation Modal */}
            <ConfirmModal
                isOpen={showRemoveConfirm}
                onClose={() => {
                    setShowRemoveConfirm(false);
                    setParticipantToRemove(null);
                }}
                onConfirm={confirmRemove}
                title="Remove Participant"
                message={`Are you sure you want to remove "${participantToRemove?.name}" from this event? This action cannot be undone.`}
                confirmText="Remove"
                cancelText="Cancel"
                confirmColor="bg-red-600 hover:bg-red-700"
                loading={isSubmitting}
            />
        </>
    );
}