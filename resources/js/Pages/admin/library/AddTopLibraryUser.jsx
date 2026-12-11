import { useEffect, useMemo, useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '../../../layouts/AdminLayout';
import EditTopUser, { TopLibraryUserForm } from './EditTopUser';
import ViewTopUser from './ViewTopUser';

const MAX_TOP_USERS = 4;
const PAGE_SIZE = 4;

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' },
];

/* ---------- helpers ---------- */

function formatMonth(month) {
  if (!month) return '—';

  const date = new Date(`${String(month).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function groupByMonth(list) {
  return list.reduce((acc, user) => {
    const key = String(user.month || '').slice(0, 7);
    const last = acc[acc.length - 1];
    if (last && last.key === key) {
      last.users.push(user);
    } else {
      acc.push({ key, month: user.month, users: [user] });
    }
    return acc;
  }, []);
}

function getPageItems(current, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const items = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) items.push('ellipsis');
  for (let i = start; i <= end; i += 1) items.push(i);
  if (end < total - 1) items.push('ellipsis');
  items.push(total);

  return items;
}

/* ---------- small pieces ---------- */

const outlineBtn =
  'rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';

function Avatar({ user, size = 'md' }) {
  const dims = size === 'lg' ? 'h-16 w-16 text-xl' : 'h-10 w-10 text-sm';

  return user.photo_url ? (
    <img src={user.photo_url} alt="" className={`${dims} shrink-0 rounded-full object-cover ring-1 ring-slate-200`} />
  ) : (
    <div className={`${dims} flex shrink-0 items-center justify-center rounded-full bg-slate-100 font-semibold text-slate-500 ring-1 ring-slate-200`}>
      {(user.name || '?').charAt(0).toUpperCase()}
    </div>
  );
}

function StatusBadge({ active }) {
  return active ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      Archived
    </span>
  );
}

function RowActions({ user, busy, fill = false, onEdit, onArchive, onView }) {
  const grow = fill ? 'flex-1' : '';

  return (
    <div className={`flex gap-2 ${fill ? 'w-full' : 'justify-end'}`}>
      {user.is_active ? (
        <>
          <button type="button" onClick={() => onEdit(user)} aria-label={`Edit ${user.name}`} className={`${outlineBtn} ${grow}`}>
            Edit
          </button>
          <button
            type="button"
            onClick={() => onArchive(user)}
            disabled={busy}
            aria-label={`Archive ${user.name}`}
            className={`rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50 ${grow}`}
          >
            {busy ? 'Archiving…' : 'Archive'}
          </button>
        </>
      ) : (
        <button type="button" onClick={() => onView(user)} aria-label={`View ${user.name}`} className={`${outlineBtn} ${grow}`}>
          View
        </button>
      )}
    </div>
  );
}

function ViewToggle({ value, onChange }) {
  const base =
    'inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';
  const on = 'bg-white text-slate-900 shadow-sm';
  const off = 'text-slate-500 hover:text-slate-800';

  return (
    <div className="inline-flex rounded-lg bg-slate-100 p-1" role="group" aria-label="Layout">
      <button type="button" onClick={() => onChange('list')} aria-pressed={value === 'list'} aria-label="List layout" title="List" className={`${base} ${value === 'list' ? on : off}`}>
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      <button type="button" onClick={() => onChange('cards')} aria-pressed={value === 'cards'} aria-label="Card layout" title="Cards" className={`${base} ${value === 'cards' ? on : off}`}>
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5h6v6H4V5zm10 0h6v6h-6V5zM4 15h6v4H4v-4zm10 0h6v4h-6v-4z" />
        </svg>
      </button>
    </div>
  );
}

function Pagination({ page, totalPages, total, pageSize, onChange }) {
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const baseBtn =
    'inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg border px-3 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600';
  const navBtn = `${baseBtn} border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white`;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-6 py-4 sm:flex-row">
      <p className="text-sm text-slate-600">
        Showing <span className="font-medium text-slate-900">{from}–{to}</span> of{' '}
        <span className="font-medium text-slate-900">{total}</span>
      </p>

      <nav className="flex items-center gap-1.5" aria-label="Pagination">
        <button type="button" onClick={() => onChange(page - 1)} disabled={page === 1} className={navBtn}>
          Previous
        </button>

        <div className="hidden items-center gap-1.5 sm:flex">
          {getPageItems(page, totalPages).map((item, i) =>
            item === 'ellipsis' ? (
              <span key={`e-${i}`} className="px-1 text-slate-400" aria-hidden="true">…</span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => onChange(item)}
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                className={`${baseBtn} tabular-nums ${
                  item === page
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-transparent text-slate-700 hover:bg-slate-100'
                }`}
              >
                {item}
              </button>
            )
          )}
        </div>

        <span className="px-2 text-sm text-slate-600 sm:hidden">Page {page} of {totalPages}</span>

        <button type="button" onClick={() => onChange(page + 1)} disabled={page === totalPages} className={navBtn}>
          Next
        </button>
      </nav>
    </div>
  );
}

function ArchiveDialog({ user, busy, onCancel, onConfirm }) {
  useEffect(() => {
    if (!user) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !busy) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [user, busy, onCancel]);

  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40" onClick={busy ? undefined : onCancel} aria-hidden="true" />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="archive-title"
        aria-describedby="archive-desc"
        className="relative w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <h3 id="archive-title" className="text-base font-semibold text-slate-900">Archive {user.name}?</h3>
        <p id="archive-desc" className="mt-2 text-sm text-slate-600">
          Their photo will be deleted, but their record will remain in history.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onCancel} disabled={busy} className={`${outlineBtn} px-4 py-2 disabled:opacity-50`}>
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 disabled:opacity-60"
          >
            {busy ? 'Archiving…' : 'Archive user'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- page ---------- */

export default function AddTopLibraryUser({ topUsers = [], currentMonthCount = 0, previousMonthCount = 0 }) {
  const [activeTab, setActiveTab] = useState('all');
  const [layout, setLayout] = useState('list');
  const [editingUser, setEditingUser] = useState(null);
  const [viewingUser, setViewingUser] = useState(null);
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [deletingUserId, setDeletingUserId] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const users = useMemo(
    () =>
      (Array.isArray(topUsers) ? [...topUsers] : []).sort((a, b) => {
        const monthOrder = String(b.month || '').localeCompare(String(a.month || ''));
        return monthOrder || Number(b.books_borrowed || 0) - Number(a.books_borrowed || 0);
      }),
    [topUsers]
  );

  // Computed from the full list so they stay right when filtered or paginated.
  const { rankById, maxBooksByMonth, countByMonth } = useMemo(() => {
    const rank = {};
    const max = {};
    const count = {};
    groupByMonth(users).forEach((group) => {
      count[group.key] = group.users.length;
      max[group.key] = Math.max(...group.users.map((u) => Number(u.books_borrowed) || 0), 1);
      group.users.forEach((u, i) => {
        rank[u.id] = i + 1;
      });
    });
    return { rankById: rank, maxBooksByMonth: max, countByMonth: count };
  }, [users]);

  const statusCounts = useMemo(
    () => ({
      all: users.length,
      active: users.filter((u) => u.is_active).length,
      archived: users.filter((u) => !u.is_active).length,
    }),
    [users]
  );

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter === 'active' && !u.is_active) return false;
      if (statusFilter === 'archived' && u.is_active) return false;
      return !term || String(u.name || '').toLowerCase().includes(term);
    });
  }, [users, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageUsers = filteredUsers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const pageGroups = groupByMonth(pageUsers);
  const hasFilters = search.trim() !== '' || statusFilter !== 'all';
  const isFull = currentMonthCount >= MAX_TOP_USERS;
  const isForm = activeTab === 'add';

  const openAddTab = () => {
    setEditingUser(null);
    setActiveTab('add');
  };

  const closeForm = () => {
    setEditingUser(null);
    setActiveTab('all');
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setPage(1);
  };

  const confirmArchive = () => {
    if (!archiveTarget) return;

    setDeletingUserId(archiveTarget.id);
    router.delete(route('admin.top-library-user.archive', archiveTarget.id), {
      preserveScroll: true,
      onFinish: () => {
        setDeletingUserId(null);
        setArchiveTarget(null);
      },
    });
  };

  const actionProps = {
    onEdit: setEditingUser,
    onArchive: setArchiveTarget,
    onView: setViewingUser,
  };

  return (
    <AdminLayout title="Library Management">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Top readers</h2>
            <p className="text-sm text-gray-600">
              Manage and track monthly library reader recognition
            </p>
            <p className="mt-1 text-xs text-gray-500">
              View active and archived top readers.
            </p>
          </div>

          {!isForm && (
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium tabular-nums text-slate-900">
                  {currentMonthCount} of {MAX_TOP_USERS} slots used
                </p>
                <div className="mt-1.5 flex justify-end gap-1" role="img" aria-label={`${currentMonthCount} of ${MAX_TOP_USERS} slots used this month`}>
                  {Array.from({ length: MAX_TOP_USERS }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 w-8 rounded-full ${i < currentMonthCount ? (isFull ? 'bg-amber-500' : 'bg-blue-600') : 'bg-slate-200'}`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={openAddTab}
                disabled={isFull}
                title={isFull ? 'This month already has the maximum number of readers' : undefined}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Add top user
              </button>
            </div>
          )}
        </div>

        {/* Informational banner */}
        <div className="flex items-start gap-4 rounded-xl border border-blue-100 bg-[#f2f7ff] p-5 sm:p-6">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="mb-1 text-sm font-semibold text-[#1a4fa0]">
              Monthly Top Reader Management
            </h3>
            <p className="text-sm leading-relaxed text-[#1a4fa0]/80">
              Add up to {MAX_TOP_USERS} readers each month, ranked by books borrowed. Archive previous-month readers before starting a new list; their records remain in history, but their photos are removed.
            </p>
          </div>
        </div>

        {/* Notice: only when there is something to do */}
        {!isForm && previousMonthCount > 0 && (
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
            <svg className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
            <p>
              Archive all previous-month users before adding users for this month. Archiving removes their photos
              but keeps their records in history.
            </p>
          </div>
        )}

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          {isForm ? (
            <div className="p-6">
              <div className="mb-6 flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <h3 className="text-base font-semibold text-slate-900">
                  {editingUser ? 'Edit top user' : 'Add top user'}
                </h3>
                <button type="button" onClick={closeForm} className={outlineBtn}>
                  Back to list
                </button>
              </div>
              <div className="mb-6 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900" role="note">
                <p className="font-medium">How monthly recognition works</p>
                <p className="mt-1">
                  Readers are grouped by month and ranked by books borrowed, with up to {MAX_TOP_USERS} entries per month.
                  Archived entries remain in the history, but their photos are removed.
                </p>
              </div>
              <TopLibraryUserForm
                key={editingUser?.id || 'new-top-user'}
                initialData={editingUser}
                previousMonthCount={previousMonthCount}
                onCancel={closeForm}
                onSuccess={closeForm}
              />
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center px-6 py-16 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                <svg className="h-6 w-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <p className="font-medium text-slate-900">No top readers yet</p>
              <p className="mt-1 text-sm text-slate-500">Add a reader to start this month's list.</p>
            </div>
          ) : (
            <>
              {/* Toolbar */}
              <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-xs">
                  <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
                  </svg>
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search by name"
                    aria-label="Search readers by name"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 lg:justify-end">
                  <div className="inline-flex rounded-lg bg-slate-100 p-1" role="group" aria-label="Filter by status">
                    {STATUS_FILTERS.map((f) => (
                      <button
                        key={f.value}
                        type="button"
                        onClick={() => {
                          setStatusFilter(f.value);
                          setPage(1);
                        }}
                        aria-pressed={statusFilter === f.value}
                        className={`rounded-md px-3 py-1 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          statusFilter === f.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {f.label}
                        <span className="ml-1.5 tabular-nums text-slate-400">{statusCounts[f.value]}</span>
                      </button>
                    ))}
                  </div>
                  <ViewToggle value={layout} onChange={setLayout} />
                </div>
              </div>

              {filteredUsers.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <p className="font-medium text-slate-900">No readers match your filters</p>
                  <p className="mt-1 text-sm text-slate-500">Try a different name or status.</p>
                  {hasFilters && (
                    <button type="button" onClick={clearFilters} className={`${outlineBtn} mt-4`}>
                      Clear filters
                    </button>
                  )}
                </div>
              ) : (
                <>
                  {layout === 'list' ? (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[680px] border-collapse text-left">
                        <thead>
                          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                            <th scope="col" className="w-20 px-6 py-3">Rank</th>
                            <th scope="col" className="px-6 py-3">Reader</th>
                            <th scope="col" className="px-6 py-3">Books borrowed</th>
                            <th scope="col" className="px-6 py-3">Status</th>
                            <th scope="col" className="px-6 py-3 text-right">Actions</th>
                          </tr>
                        </thead>

                        {pageGroups.map((group) => (
                          <tbody key={group.key || 'unknown'} className="divide-y divide-slate-100">
                            <tr className="border-y border-slate-200 bg-slate-50/60">
                              <th scope="colgroup" colSpan={5} className="px-6 py-2.5 text-left text-sm font-semibold text-slate-700">
                                {formatMonth(group.month)}
                                <span className="ml-2 font-normal text-slate-500">
                                  {countByMonth[group.key]} {countByMonth[group.key] === 1 ? 'reader' : 'readers'}
                                </span>
                              </th>
                            </tr>

                            {group.users.map((user) => {
                              const books = Number(user.books_borrowed || 0);
                              const rank = rankById[user.id];
                              const width = Math.round((books / (maxBooksByMonth[group.key] || 1)) * 100);

                              return (
                                <tr key={user.id} className="bg-white transition-colors hover:bg-slate-50">
                                  <td className="px-6 py-4">
                                    <span className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${rank === 1 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                                      {rank}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                      <Avatar user={user} />
                                      <div className="min-w-0">
                                        <p className={`text-sm font-medium ${user.is_active ? 'text-slate-900' : 'text-slate-600'}`}>{user.name}</p>
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                      <span className="w-14 text-sm font-semibold tabular-nums text-slate-800">{books.toLocaleString()}</span>
                                      <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-slate-100 md:block" role="presentation">
                                        <div className={`h-full rounded-full ${user.is_active ? 'bg-blue-600' : 'bg-slate-300'}`} style={{ width: `${width}%` }} />
                                      </div>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <StatusBadge active={!!user.is_active} />
                                  </td>
                                  <td className="px-6 py-4">
                                    <RowActions user={user} busy={deletingUserId === user.id} {...actionProps} />
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        ))}
                      </table>
                    </div>
                  ) : (
                    <ul className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
                      {pageUsers.map((user) => {
                        const books = Number(user.books_borrowed || 0);

                        return (
                          <li key={user.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5">
                            <div className="flex items-center justify-between">
                              <span className={`inline-flex h-7 min-w-[1.75rem] items-center justify-center rounded-full px-2 text-xs font-semibold tabular-nums ${rankById[user.id] === 1 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                                #{rankById[user.id]}
                              </span>
                              <StatusBadge active={!!user.is_active} />
                            </div>

                            <div className="mt-4 flex flex-col items-center text-center">
                              <Avatar user={user} size="lg" />
                              <p className="mt-3 w-full truncate text-sm font-semibold text-slate-900">{user.name}</p>
                              <p className="text-xs text-slate-500">{formatMonth(user.month)}</p>
                            </div>

                            <div className="mt-4 border-t border-slate-100 pt-4 text-center">
                              <p className="text-2xl font-semibold tabular-nums text-slate-900">{books.toLocaleString()}</p>
                              <p className="text-xs text-slate-500">books borrowed</p>
                            </div>

                            <div className="mt-4">
                              <RowActions user={user} busy={deletingUserId === user.id} fill {...actionProps} />
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <Pagination
                    page={currentPage}
                    totalPages={totalPages}
                    total={filteredUsers.length}
                    pageSize={PAGE_SIZE}
                    onChange={setPage}
                  />
                </>
              )}
            </>
          )}
        </section>
      </div>

      <EditTopUser user={editingUser} onClose={closeForm} onSuccess={closeForm} />
      <ViewTopUser
        user={viewingUser}
        rank={viewingUser ? rankById[viewingUser.id] : undefined}
        rankTotal={viewingUser ? countByMonth[String(viewingUser.month || '').slice(0, 7)] : undefined}
        onClose={() => setViewingUser(null)}
      />
      <ArchiveDialog
        user={archiveTarget}
        busy={deletingUserId !== null}
        onCancel={() => setArchiveTarget(null)}
        onConfirm={confirmArchive}
      />
    </AdminLayout>
  );
}