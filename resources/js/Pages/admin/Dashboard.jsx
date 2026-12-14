import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Link } from '@inertiajs/react';
import AdminLayout from '../../layouts/AdminLayout';

const EMPTY_STATS = {
    totalArticles: 0,
    pendingArticles: 0,
    rejectedArticles: 0,
    departmentArticles: 0,
    departmentPendingArticles: 0,
    departmentRejectedArticles: 0,
    totalEvents: 0,
    activeEvents: 0,
    upcomingEvents: 0,
    pastEvents: 0,
};

const STATUS_STYLES = {
    approved: { label: 'Approved', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    pending: { label: 'Pending review', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
    rejected: { label: 'Rejected', badge: 'bg-red-50 text-red-700 border-red-200' },
    active: { label: 'Active', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    upcoming: { label: 'Upcoming', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
    completed: { label: 'Past', badge: 'bg-gray-100 text-gray-700 border-gray-200' },
    cancelled: { label: 'Cancelled', badge: 'bg-red-50 text-red-700 border-red-200' },
};

const formatNumber = (value) => Number(value || 0).toLocaleString();

// Department names from different sources can differ in case or spacing.
const normalize = (value) => String(value ?? '').trim().toLowerCase();

const capitalize = (value) => (value ? value.charAt(0).toUpperCase() + value.slice(1) : '');

// Accepts ISO dates and values that are already human-readable (e.g. "2 hours ago").
function formatActivityDate(value) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function StatCard({ title, value, description, footer, icon, iconClass }) {
    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <p className="mt-1 text-3xl font-bold tabular-nums text-gray-900">{formatNumber(value)}</p>
                    <p className="mt-1 text-xs leading-relaxed text-gray-500">{description}</p>
                </div>
                <div className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${iconClass}`}>
                    {icon}
                </div>
            </div>
            {footer}
        </div>
    );
}

function EventBreakdown({ active, upcoming, past }) {
    const items = [
        { label: 'Active', value: active, text: 'text-emerald-700', bar: 'bg-emerald-500' },
        { label: 'Upcoming', value: upcoming, text: 'text-blue-700', bar: 'bg-blue-500' },
        { label: 'Past', value: past, text: 'text-gray-700', bar: 'bg-gray-400' },
    ];
    const sum = items.reduce((total, item) => total + Number(item.value || 0), 0);

    return (
        <div className="mt-4 border-t border-gray-100 pt-3">
            {sum > 0 && (
                <div
                    className="mb-3 flex h-1.5 w-full overflow-hidden rounded-full bg-gray-100"
                    role="img"
                    aria-label={`${active} active, ${upcoming} upcoming, ${past} past events`}
                >
                    {items.map((item) =>
                        item.value > 0 ? (
                            <div key={item.label} className={item.bar} style={{ width: `${(item.value / sum) * 100}%` }} />
                        ) : null
                    )}
                </div>
            )}
            <div className="grid grid-cols-3 gap-2 text-center">
                {items.map((item) => (
                    <div key={item.label}>
                        <p className={`text-lg font-semibold tabular-nums ${item.text}`}>{formatNumber(item.value)}</p>
                        <p className="text-[11px] text-gray-500">{item.label}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ArticleStatusBreakdown({ pending, rejected }) {
    return (
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3 text-center">
            <div>
                <p className="text-lg font-semibold tabular-nums text-amber-700">{formatNumber(pending)}</p>
                <p className="text-[11px] text-gray-500">Pending</p>
            </div>
            <div>
                <p className="text-lg font-semibold tabular-nums text-red-700">{formatNumber(rejected)}</p>
                <p className="text-[11px] text-gray-500">Rejected</p>
            </div>
        </div>
    );
}

function DepartmentRow({ rank, name, count, maxCount, highlight }) {
    return (
        <li>
            <div className="flex items-center justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2">
                    <span
                        className={`flex h-6 min-w-[1.5rem] flex-shrink-0 items-center justify-center rounded-full px-1 text-xs font-semibold ${
                            rank === 1 ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'
                        }`}
                        aria-label={rank ? `Rank ${rank}` : 'Not ranked'}
                    >
                        {rank ?? '-'}
                    </span>
                    <span className="truncate font-medium text-gray-800">{name}</span>
                </span>
                <span className="flex-shrink-0 tabular-nums text-gray-600">
                    {count === 0 ? 'No articles yet' : `${formatNumber(count)} ${count === 1 ? 'article' : 'articles'}`}
                </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                <div
                    className={`h-full rounded-full ${highlight ? 'bg-emerald-500' : 'bg-gray-400'} transition-[width] duration-500 motion-reduce:transition-none`}
                    style={{ width: `${maxCount > 0 ? Math.min(100, (count / maxCount) * 100) : 0}%` }}
                />
            </div>
        </li>
    );
}

function LoadingSkeleton() {
    return (
        <AdminLayout title="Dashboard">
            <div className="mb-6" aria-hidden="true">
                <div className="h-8 w-64 animate-pulse rounded bg-gray-200" />
                <div className="mt-2 h-4 w-96 max-w-full animate-pulse rounded bg-gray-200" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading dashboard">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                        <div className="flex items-start justify-between">
                            <div className="space-y-2">
                                <div className="h-4 w-28 rounded bg-gray-200" />
                                <div className="h-8 w-16 rounded bg-gray-200" />
                                <div className="h-3 w-40 rounded bg-gray-200" />
                            </div>
                            <div className="h-11 w-11 rounded-xl bg-gray-200" />
                        </div>
                    </div>
                ))}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3" aria-hidden="true">
                <div className="h-56 animate-pulse rounded-2xl border border-gray-200 bg-white shadow-sm" />
                <div className="h-56 animate-pulse rounded-2xl border border-gray-200 bg-white shadow-sm lg:col-span-2" />
            </div>
        </AdminLayout>
    );
}

export default function Dashboard({
    user = null,
    stats: initialStats = null,
    recentActivity: initialRecentActivity = null,
    departmentRanking: initialDepartmentRanking = null,
}) {
    const [stats, setStats] = useState({ ...EMPTY_STATS, ...(initialStats || {}) });
    const [recentActivity, setRecentActivity] = useState(initialRecentActivity || []);
    const [departmentRanking, setDepartmentRanking] = useState(initialDepartmentRanking || []);
    const [currentUser, setCurrentUser] = useState(user);
    const [isLoading, setIsLoading] = useState(!initialStats);
    const [error, setError] = useState('');
    const [showAllDepartments, setShowAllDepartments] = useState(false);

    const fetchDashboardData = async () => {
        setError('');
        setIsLoading(true);
        try {
            const apiBase = import.meta.env.BASE_URL || '/';
            const { data } = await axios.get(`${apiBase}api/dashboard/stats`);
            setStats({ ...EMPTY_STATS, ...(data.stats || {}) });
            setRecentActivity(data.recentActivity || []);
            setDepartmentRanking(data.departmentRanking || []);
            if (data.user) setCurrentUser(data.user);
        } catch (err) {
            console.error('Failed to fetch dashboard data:', err);
            setError('We could not load your dashboard data. Check your connection and try again.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        // Data passed from the server (Inertia) wins; otherwise fetch from the API.
        if (!initialStats) fetchDashboardData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const departments = currentUser?.departments || [];

    const statCards = useMemo(
        () => [
            {
                title: 'Articles across all departments',
                value: stats.totalArticles,
                description: 'Total articles posted by every department.',
                footer: (
                    <ArticleStatusBreakdown
                        pending={stats.pendingArticles}
                        rejected={stats.rejectedArticles}
                    />
                ),
                iconClass: 'bg-blue-50 text-blue-600',
                icon: (
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                    </svg>
                ),
            },
            {
                title: 'Your department total articles',
                value: stats.departmentArticles,
                description: 'Total articles posted in your department(s).',
                footer: (
                    <ArticleStatusBreakdown
                        pending={stats.departmentPendingArticles}
                        rejected={stats.departmentRejectedArticles}
                    />
                ),
                iconClass: 'bg-emerald-50 text-emerald-600',
                icon: (
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                ),
            },
            {
                title: 'Your department events',
                value: stats.totalEvents,
                description: 'Events assigned to your department(s).',
                iconClass: 'bg-violet-50 text-violet-600',
                footer: (
                    <EventBreakdown
                        active={stats.activeEvents}
                        upcoming={stats.upcomingEvents}
                        past={stats.pastEvents}
                    />
                ),
                icon: (
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                ),
            },
        ],
        [stats]
    );

    // Rank departments by total article postings. Departments with equal counts share a rank.
    const { topThree, maxCount, myRows } = useMemo(() => {
        const ranked = departmentRanking
            .map((dept) => ({
                name: dept.name || dept.department,
                count: Number(
                    dept.totalPostings ?? dept.total_postings ?? dept.activePostings ?? dept.active_postings ?? dept.postedArticles ?? 0
                ),
            }))
            .filter((dept) => dept.name && dept.count > 0)
            .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

        ranked.forEach((dept, i) => {
            dept.rank = i > 0 && dept.count === ranked[i - 1].count ? ranked[i - 1].rank : i + 1;
        });

        const top = ranked.slice(0, 3);
        const mine = (currentUser?.departments || [])
            .map(
                (name) =>
                    ranked.find((dept) => normalize(dept.name) === normalize(name)) || { name, count: 0, rank: null }
            )
            .sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity));

        return { topThree: top, maxCount: top[0]?.count || 0, myRows: mine };
    }, [departmentRanking, currentUser]);

    if (isLoading) return <LoadingSkeleton />;

    const displayDepartments = showAllDepartments ? departments : departments.slice(0, 1);
    const hiddenCount = departments.length - 1;
    const isMine = (name) => departments.some((dept) => normalize(dept) === normalize(name));

    return (
        <AdminLayout
            title="Dashboard"
            headerBelowTitle={
                <div className="mt-4">
                    <h2 className="text-2xl font-bold text-gray-800">
                        Welcome back, {currentUser?.firstname || currentUser?.name || 'Admin'}
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                        Here's an overview of your department's articles and events.
                    </p>
                    {departments.length > 0 && (
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="text-xs text-gray-500">Your departments:</span>
                            {displayDepartments.map((dept) => (
                                <span
                                    key={dept}
                                    className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700"
                                >
                                    {dept}
                                </span>
                            ))}
                            {hiddenCount > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setShowAllDepartments((open) => !open)}
                                    aria-expanded={showAllDepartments}
                                    className="inline-flex items-center rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400"
                                >
                                    {showAllDepartments ? 'Show less' : `+${hiddenCount} more`}
                                </button>
                            )}
                        </div>
                    )}
                </div>
            }
        >
            {error ? (
                <div
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                    role="alert"
                >
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={fetchDashboardData}
                        className="rounded-lg border border-red-300 bg-white px-3 py-1 font-medium text-red-700 transition-colors hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                    >
                        Try again
                    </button>
                </div>
            ) : (
                <>
                    {/* Statistics */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {statCards.map((card) => (
                            <StatCard key={card.title} {...card} />
                        ))}
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
                        {/* Top departments by postings, with the user's own rank below */}
                        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm" aria-labelledby="departments-heading">
                            <h3 id="departments-heading" className="text-base font-semibold text-gray-800">
                                Top departments
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">Top 3 departments by total article postings.</p>
                            {topThree.length === 0 ? (
                                <p className="mt-6 text-sm text-gray-500">
                                    No published articles yet. Departments will be ranked here once articles are approved.
                                </p>
                            ) : (
                                <ol className="mt-4 space-y-4">
                                    {topThree.map((dept) => (
                                        <DepartmentRow
                                            key={dept.name}
                                            {...dept}
                                            maxCount={maxCount}
                                            highlight={isMine(dept.name)}
                                        />
                                    ))}
                                </ol>
                            )}
                            {myRows.length > 0 && (
                                <div className="mt-5 border-t border-gray-100 pt-4">
                                    <h4 className="text-sm font-semibold text-gray-800">
                                        {myRows.length === 1 ? 'Your department rank' : 'Your department ranks'}
                                    </h4>
                                    <ol className="mt-3 space-y-4">
                                        {myRows.map((dept) => (
                                            <DepartmentRow key={dept.name} {...dept} maxCount={maxCount} highlight />
                                        ))}
                                    </ol>
                                </div>
                            )}
                        </section>

                        {/* Recent activity */}
                        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-2" aria-labelledby="activity-heading">
                            <h3 id="activity-heading" className="text-base font-semibold text-gray-800">
                                Recent activity
                            </h3>
                            {recentActivity.length === 0 ? (
                                <p className="mt-6 text-sm text-gray-500">
                                    No recent article or event activity is available for your department(s).
                                </p>
                            ) : (
                                <ul className="mt-3 max-h-[32rem] divide-y divide-gray-100 overflow-y-auto pr-2">
                                    {recentActivity.map((item, index) => {
                                        const status = STATUS_STYLES[String(item.status || '').toLowerCase()];
                                        const meta = [
                                            capitalize(item.type),
                                            item.department || item.user,
                                            formatActivityDate(item.created_at || item.time),
                                        ].filter(Boolean);
                                        return (
                                            <li
                                                key={item.id ? `${item.type || 'item'}-${item.id}` : index}
                                                className="flex items-center justify-between gap-4 py-3"
                                            >
                                                {item.url ? (
                                                    <Link
                                                        href={item.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="group flex min-w-0 flex-1 items-center justify-between gap-4 rounded-md text-left hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                                    >
                                                        <div className="min-w-0 py-1">
                                                            <p className="truncate text-sm font-medium text-gray-800 group-hover:text-emerald-700">
                                                                {item.title || item.description || 'Untitled'}
                                                            </p>
                                                            {meta.length > 0 && (
                                                                <p className="mt-0.5 truncate text-xs text-gray-500">{meta.join(', ')}</p>
                                                            )}
                                                        </div>
                                                        {status && (
                                                            <span className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium ${status.badge}`}>
                                                                {status.label}
                                                            </span>
                                                        )}
                                                    </Link>
                                                ) : (
                                                    <>
                                                        <div className="min-w-0">
                                                            <p className="truncate text-sm font-medium text-gray-800">
                                                                {item.title || item.description || 'Untitled'}
                                                            </p>
                                                            {meta.length > 0 && (
                                                                <p className="mt-0.5 truncate text-xs text-gray-500">{meta.join(', ')}</p>
                                                            )}
                                                        </div>
                                                        {status && (
                                                            <span className={`flex-shrink-0 rounded-full border px-2 py-0.5 text-xs font-medium ${status.badge}`}>
                                                                {status.label}
                                                            </span>
                                                        )}
                                                    </>
                                                )}
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </section>
                    </div>
                </>
            )}
        </AdminLayout>
    );
}