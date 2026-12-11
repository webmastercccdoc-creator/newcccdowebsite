import { useId, useRef, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import Modal from '@/components/admin/Modal';

export default function EditTopUser({ user, onClose, onSuccess }) {
  return (
    <Modal
      isOpen={Boolean(user)}
      onClose={onClose}
      title="Edit top user"
      size="lg"
    >
      {user && (
        <TopLibraryUserForm
          key={user.id}
          initialData={user}
          onCancel={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
}

const inputClass = (hasError) =>
  `block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 ${
    hasError
      ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
      : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/20'
  }`;

function Field({ id, label, hint, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-900">
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TopLibraryUserForm({
  onCancel,
  onSuccess,
  initialData = null,
  previousMonthCount = 0,
}) {
  const uid = useId();
  const fileInputRef = useRef(null);

  const { data, setData, post, processing, errors, reset } = useForm({
    id: initialData?.id || null,
    name: initialData?.name || '',
    books_borrowed: initialData?.books_borrowed || 0,
    user_id: initialData?.user_id || null,
    month: initialData?.month?.slice(0, 7) || new Date().toISOString().slice(0, 7),
    photo: null,
  });

  const [preview, setPreview] = useState(initialData?.photo_url || null);

  const handlePhoto = (event) => {
    const file = event.target.files?.[0] || null;
    setData('photo', file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  const submit = (event) => {
    event.preventDefault();
    post(route('admin.top-library-user.save'), {
      forceFormData: true,
      preserveScroll: true,
      onSuccess: () => {
        reset();
        onSuccess();
      },
    });
  };

  const removePhoto = () => {
    if (initialData?.id) {
      router.delete(route('admin.top-library-user.remove-photo', initialData.id), {
        preserveScroll: true,
        onSuccess: () => setPreview(null),
      });
      return;
    }

    setData('photo', null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const ids = {
    photo: `${uid}-photo`,
    name: `${uid}-name`,
    books: `${uid}-books`,
    month: `${uid}-month`,
  };

  return (
    <form onSubmit={submit} className="w-full space-y-6">
      {errors.limit && (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errors.limit}
        </p>
      )}
      {errors.previous_users && (
        <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {errors.previous_users}
        </p>
      )}

      {/* Photo */}
      <div>
        <p className="text-sm font-medium text-slate-900">Photo</p>
        <div className="mt-2 flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          {preview ? (
            <img
              src={preview}
              alt="Photo preview"
              className="h-16 w-16 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-slate-400 ring-1 ring-slate-200">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor={ids.photo}
                className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm transition-colors focus-within:ring-2 focus-within:ring-blue-600 hover:bg-slate-50"
              >
                {preview ? 'Change photo' : 'Upload photo'}
                <input
                  ref={fileInputRef}
                  id={ids.photo}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handlePhoto}
                  aria-describedby={`${ids.photo}-hint`}
                  className="sr-only"
                />
              </label>

              {preview && (
                <button
                  type="button"
                  onClick={removePhoto}
                  className="rounded-lg px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  Remove
                </button>
              )}
            </div>
            <p id={`${ids.photo}-hint`} className="mt-2 text-xs leading-relaxed text-slate-500">
              Optional. JPG, PNG, or WebP up to 2 MB. A clear square or portrait photo works best and will be cropped to fit.
              Without a photo, the reader’s initials are shown instead.
            </p>
            {data.photo && (
              <p className="mt-1 truncate text-xs text-slate-600" title={data.photo.name}>
                Selected: {data.photo.name}
              </p>
            )}
            {!data.photo && preview && (
              <p className="mt-1 text-xs text-slate-600">
                Current photo will be kept unless you remove it or upload a replacement.
              </p>
            )}
            {!data.photo && !preview && (
              <p className="mt-1 text-xs text-slate-600">
                No photo selected.
              </p>
            )}
          </div>
        </div>
        {errors.photo && <p className="mt-1.5 text-sm text-red-600">{errors.photo}</p>}
      </div>

      {/* Name */}
      <Field id={ids.name} label="Name" error={errors.name}>
        <input
          id={ids.name}
          type="text"
          value={data.name}
          onChange={(event) => setData('name', event.target.value)}
          className={inputClass(errors.name)}
          placeholder="Enter the reader's name"
          aria-invalid={errors.name ? 'true' : undefined}
          aria-describedby={errors.name ? `${ids.name}-error` : undefined}
          required
        />
      </Field>

      {/* Books + month */}
      <div className="grid gap-6 sm:grid-cols-2">
        <Field
          id={ids.books}
          label="Books borrowed"
          hint="Readers are ranked by this number."
          error={errors.books_borrowed}
        >
          <input
            id={ids.books}
            type="number"
            min="0"
            inputMode="numeric"
            value={data.books_borrowed}
            onChange={(event) => setData('books_borrowed', event.target.value)}
            className={`${inputClass(errors.books_borrowed)} tabular-nums`}
            aria-invalid={errors.books_borrowed ? 'true' : undefined}
            aria-describedby={`${ids.books}-${errors.books_borrowed ? 'error' : 'hint'}`}
            required
          />
        </Field>

        <Field id={ids.month} label="Month" error={errors.month}>
          <input
            id={ids.month}
            type="month"
            value={data.month?.slice(0, 7) || ''}
            onChange={(event) => setData('month', event.target.value)}
            className={inputClass(errors.month)}
            aria-invalid={errors.month ? 'true' : undefined}
            aria-describedby={errors.month ? `${ids.month}-error` : undefined}
            required
          />
        </Field>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={processing}
          className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {processing ? 'Saving…' : initialData ? 'Save changes' : 'Add user'}
        </button>
      </div>

      {/* Shown when adding while previous-month users are still active */}
      <Modal
        isOpen={!initialData && previousMonthCount > 0}
        onClose={onCancel}
        title="Archive previous users first"
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <svg className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
            <p className="text-sm text-amber-900">
              Archive the {previousMonthCount} active top user{previousMonthCount === 1 ? '' : 's'} from
              previous months before adding users for this month.
            </p>
          </div>
          <p className="text-sm text-slate-600">
            Archiving deletes their photos but keeps their records in the database and history.
          </p>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2"
            >
              Got it
            </button>
          </div>
        </div>
      </Modal>
    </form>
  );
}