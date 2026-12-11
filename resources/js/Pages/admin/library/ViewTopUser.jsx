import Modal from '@/components/admin/Modal';

function formatMonth(month) {
  if (!month) return '—';

  const date = new Date(`${String(month).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/**
 * Optional props:
 *  - rank:      the user's rank within their month (1 = top reader)
 *  - rankTotal: how many readers were recorded for that month
 */
export default function ViewTopUser({ user, rank, rankTotal, onClose }) {
  const books = Number(user?.books_borrowed || 0);
  const hasRank = Number.isFinite(Number(rank)) && Number(rank) > 0;

  return (
    <Modal
      isOpen={Boolean(user)}
      onClose={onClose}
      title="Archived top user"
      size="md"
    >
      {user && (
        <div className="-mt-1 space-y-6">
          {/* Profile */}
          <div className="flex items-center gap-4">
            {user.photo_url ? (
              <img
                src={user.photo_url}
                alt=""
                className="h-[72px] w-[72px] shrink-0 rounded-full object-cover ring-2 ring-white shadow-sm outline outline-1 outline-slate-200"
              />
            ) : (
              <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-slate-100 text-2xl font-semibold text-slate-500 outline outline-1 outline-slate-200">
                {(user.name || '?').charAt(0).toUpperCase()}
              </div>
            )}

            <div className="min-w-0">
              <h3 className="truncate text-xl font-semibold text-slate-900">{user.name}</h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                  Archived
                </span>
                <span className="text-sm text-slate-500">Top reader for {formatMonth(user.month)}</span>
              </div>
            </div>
          </div>

          {/* Key numbers */}
          <dl className={`grid gap-3 ${hasRank ? 'grid-cols-2' : 'grid-cols-1'}`}>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-sm text-slate-500">Books borrowed</dt>
              <dd className="mt-1 text-3xl font-semibold tabular-nums text-slate-900">
                {books.toLocaleString()}
              </dd>
            </div>

            {hasRank && (
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <dt className="text-sm text-slate-500">Rank that month</dt>
                <dd className="mt-1 flex items-baseline gap-1.5 text-3xl font-semibold tabular-nums text-slate-900">
                  #{rank}
                  {rankTotal ? (
                    <span className="text-sm font-normal text-slate-500">of {rankTotal}</span>
                  ) : null}
                </dd>
              </div>
            )}
          </dl>

          {/* Note */}
          <div className="flex items-start gap-2.5 rounded-lg bg-slate-50 px-3.5 py-3 text-sm text-slate-600">
            <svg className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p>This record stays in history. The photo was removed when the user was archived.</p>
          </div>

          {/* Footer */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 sm:w-auto"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}