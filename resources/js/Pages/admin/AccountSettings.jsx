import { useEffect, useState } from 'react';
import axios from 'axios';
import { router, usePage } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

export default function AccountSettings() {
    const { auth } = usePage().props;
    const user = auth?.user;
    const [name, setName] = useState(user?.name || '');
    const [emailNotifications, setEmailNotifications] = useState(user?.email_notifications !== false);
    const [photo, setPhoto] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(user?.profile_photo_url || '');
    const [photoPreviewFailed, setPhotoPreviewFailed] = useState(false);
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [errors, setErrors] = useState({});
    const [successMessage, setSuccessMessage] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        setName(user?.name || '');
        setEmailNotifications(user?.email_notifications !== false);
        setPhotoPreview(user?.profile_photo_url || '');
    }, [user?.name, user?.profile_photo_url, user?.email_notifications]);

    useEffect(() => {
        setPhotoPreviewFailed(false);
    }, [photoPreview]);

    useEffect(() => {
        if (!photo) {
            setPhotoPreview(user?.profile_photo_url || '');
            return undefined;
        }

        const previewUrl = URL.createObjectURL(photo);
        setPhotoPreview(previewUrl);
        return () => URL.revokeObjectURL(previewUrl);
    }, [photo, user?.profile_photo_url]);

    const handlePhotoChange = (event) => {
        const selectedPhoto = event.target.files?.[0] || null;
        setPhoto(selectedPhoto);
        setErrors((previous) => ({ ...previous, profile_photo: undefined }));
        setSuccessMessage('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErrors({});
        setSuccessMessage('');
        setIsSaving(true);

        const formData = new FormData();
        formData.append('_method', 'PATCH');
        formData.append('name', name);
        formData.append('email_notifications', emailNotifications ? '1' : '0');
        if (password) {
            formData.append('password', password);
            formData.append('password_confirmation', passwordConfirmation);
        }
        if (photo) formData.append('profile_photo', photo);

        try {
            await axios.post('/admin/account-settings', formData);
            setPhoto(null);
            setPassword('');
            setPasswordConfirmation('');
            setSuccessMessage('Your account settings have been updated.');
            router.reload({ only: ['auth'], preserveScroll: true });
        } catch (error) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors || {});
            } else {
                console.error('Failed to update account settings:', error);
                setErrors({
                    form: [error.response?.data?.message || 'Unable to save your account settings. Please try again.'],
                });
            }
        } finally {
            setIsSaving(false);
        }
    };

    const fieldError = (field) => errors[field]?.[0];

    return (
        <AdminLayout title="Account Settings">
            <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="mb-6">
                        <h2 className="text-lg font-semibold text-gray-900">Profile</h2>
                        <p className="mt-1 text-sm text-gray-500">Update your name and profile photo. Your email address cannot be changed here.</p>
                    </div>

                    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-gray-100">
                            {photoPreview && !photoPreviewFailed ? (
                                <img
                                    src={photoPreview}
                                    alt="Profile preview"
                                    onError={() => setPhotoPreviewFailed(true)}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <svg className="h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                            )}
                        </div>
                        <div className="w-full">
                            <label htmlFor="profile_photo" className="mb-1 block text-sm font-medium text-gray-700">Profile photo</label>
                            <input
                                id="profile_photo"
                                name="profile_photo"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={handlePhotoChange}
                                className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-gray-100 file:px-4 file:py-2 file:font-medium file:text-gray-700 hover:file:bg-gray-200"
                            />
                            <p className="mt-1 text-xs text-gray-500">JPG, PNG, or WebP. Maximum file size: 2 MB.</p>
                            {fieldError('profile_photo') && <p className="mt-1 text-sm text-red-600">{fieldError('profile_photo')}</p>}
                        </div>
                    </div>

                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                        <div>
                            <label htmlFor="account_name" className="mb-1 block text-sm font-medium text-gray-700">Name</label>
                            <input
                                id="account_name"
                                name="name"
                                type="text"
                                value={name}
                                onChange={(event) => {
                                    setName(event.target.value);
                                    setSuccessMessage('');
                                }}
                                required
                                maxLength={255}
                                autoComplete="name"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            {fieldError('name') && <p className="mt-1 text-sm text-red-600">{fieldError('name')}</p>}
                        </div>
                        <div>
                            <label htmlFor="account_email" className="mb-1 block text-sm font-medium text-gray-700">Email address</label>
                            <input
                                id="account_email"
                                type="email"
                                value={user?.email || ''}
                                readOnly
                                aria-readonly="true"
                                className="w-full cursor-not-allowed rounded-lg border border-gray-200 bg-gray-100 px-3 py-2 text-sm text-gray-500"
                            />
                        </div>
                    </div>
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex items-start justify-between gap-6">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">Email notifications</h2>
                            <p className="mt-1 max-w-xl text-sm text-gray-500">
                                Receive email updates about your article submissions, approvals, and rejections. This does not affect in-app notifications or security emails.
                            </p>
                        </div>
                        <label className="inline-flex shrink-0 cursor-pointer items-center gap-3">
                            <span className="text-sm font-medium text-gray-700">
                                {emailNotifications ? 'On' : 'Off'}
                            </span>
                            <input
                                type="checkbox"
                                name="email_notifications"
                                checked={emailNotifications}
                                onChange={(event) => {
                                    setEmailNotifications(event.target.checked);
                                    setSuccessMessage('');
                                }}
                                className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                                aria-label="Receive email notifications"
                            />
                        </label>
                    </div>
                    {fieldError('email_notifications') && (
                        <p className="mt-2 text-sm text-red-600">{fieldError('email_notifications')}</p>
                    )}
                </section>

                <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="mb-6">
                        <h2 className="text-lg font-semibold text-gray-900">Change password</h2>
                        <p className="mt-1 text-sm text-gray-500">Leave these fields blank if you don’t want to change your password.</p>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label htmlFor="new_password" className="mb-1 block text-sm font-medium text-gray-700">New password</label>
                            <input
                                id="new_password"
                                name="password"
                                type="password"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                autoComplete="new-password"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            {fieldError('password') && <p className="mt-1 text-sm text-red-600">{fieldError('password')}</p>}
                        </div>
                        <div>
                            <label htmlFor="password_confirmation" className="mb-1 block text-sm font-medium text-gray-700">Confirm new password</label>
                            <input
                                id="password_confirmation"
                                name="password_confirmation"
                                type="password"
                                value={passwordConfirmation}
                                onChange={(event) => setPasswordConfirmation(event.target.value)}
                                autoComplete="new-password"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </section>

                {errors.form?.[0] && (
                    <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
                        {errors.form[0]}
                    </p>
                )}
                {successMessage && (
                    <p className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700" role="status">
                        {successMessage}
                    </p>
                )}

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
