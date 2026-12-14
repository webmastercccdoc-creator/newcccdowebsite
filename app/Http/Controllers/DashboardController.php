<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\NewsArticle;
use App\Models\Department;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /**
     * Get dashboard statistics for the authenticated user
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function getStats()
    {
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'error' => 'User not authenticated'
            ], 401);
        }

        return response()->json($this->buildDashboardData($user));
    }

    private function buildDashboardData(User $user): array
    {
        $departmentRecords = $user->departments()
            ->orderBy('departments.name')
            ->get(['departments.name', 'departments.slug']);
        $departmentNames = $departmentRecords->pluck('name')->filter()->unique()->values()->all();
        $departmentValues = $departmentRecords
            ->flatMap(fn ($department) => [$department->name, $department->slug])
            ->filter()
            ->unique()
            ->values()
            ->all();

        $articleQuery = NewsArticle::query();
        $eventQuery = Event::query();
        if ($departmentValues) {
            $articleQuery->whereIn('department', $departmentValues);
            $eventQuery->whereIn('department', $departmentValues);
        } else {
            $articleQuery->whereRaw('1 = 0');
            $eventQuery->whereRaw('1 = 0');
        }

        $departmentRanking = Department::query()
            ->leftJoin('news_articles as articles', function ($join) {
                $join->on('departments.slug', '=', 'articles.department')
                    ->orOn('departments.name', '=', 'articles.department');
            })
            ->select('departments.id', 'departments.name', 'departments.slug')
            ->selectRaw('COUNT(DISTINCT articles.id) as totalPostings')
            ->groupBy('departments.id', 'departments.name', 'departments.slug')
            ->orderByDesc('totalPostings')
            ->orderBy('departments.name')
            ->get()
            ->map(fn ($department) => [
                'name' => $department->name,
                'totalPostings' => (int) $department->totalPostings,
            ])
            ->all();

        $departmentLabels = [];
        foreach ($departmentRecords as $department) {
            $departmentLabels[$department->slug] = $department->name;
            $departmentLabels[$department->name] = $department->name;
        }

        $articleActivityQuery = NewsArticle::query()
            ->select('id', 'title', 'department', 'status', 'created_at')
            ->orderByDesc('created_at');
        $eventActivityQuery = Event::query()
            ->select('id', 'title', 'department', 'status', 'created_at')
            ->orderByDesc('created_at');

        if ($departmentValues) {
            $articleActivityQuery->whereIn('department', $departmentValues);
            $eventActivityQuery->whereIn('department', $departmentValues);
        } else {
            $articleActivityQuery->where('created_by', $user->id);
            $eventActivityQuery->where('created_by', $user->id);
        }

        $recentActivity = $articleActivityQuery->get()
            ->map(fn ($article) => [
                'id' => 'article-' . $article->id,
                'type' => 'Article',
                'title' => $article->title,
                'department' => $departmentLabels[$article->department] ?? $article->department,
                'status' => strtolower((string) $article->status),
                'url' => strtolower((string) $article->status) === 'approved'
                    ? '/news/' . $article->id
                    : '/admin/articles?activity=' . $article->id,
                'created_at' => optional($article->created_at)->toIso8601String(),
            ])
            ->concat(
                $eventActivityQuery->get()->map(fn ($event) => [
                    'id' => 'event-' . $event->id,
                    'type' => 'Event',
                    'title' => $event->title,
                    'department' => $departmentLabels[$event->department] ?? $event->department,
                    'status' => strtolower((string) $event->status),
                    'url' => '/events/' . $event->id,
                    'created_at' => optional($event->created_at)->toIso8601String(),
                ])
            )
            ->sortByDesc(fn ($activity) => strtotime($activity['created_at'] ?? '') ?: 0)
            ->values()
            ->all();

        return [
            'stats' => [
                'totalArticles' => NewsArticle::count(),
                'pendingArticles' => NewsArticle::query()->whereRaw('LOWER(status) = ?', ['pending'])->count(),
                'rejectedArticles' => NewsArticle::query()->whereRaw('LOWER(status) = ?', ['rejected'])->count(),
                'departmentArticles' => (clone $articleQuery)->count(),
                'departmentPendingArticles' => (clone $articleQuery)->whereRaw('LOWER(status) = ?', ['pending'])->count(),
                'departmentRejectedArticles' => (clone $articleQuery)->whereRaw('LOWER(status) = ?', ['rejected'])->count(),
                'totalEvents' => (clone $eventQuery)->count(),
                'activeEvents' => (clone $eventQuery)->where('status', 'active')->count(),
                'upcomingEvents' => (clone $eventQuery)->where('status', 'upcoming')->count(),
                'pastEvents' => (clone $eventQuery)->where('status', 'completed')->count(),
            ],
            'departmentRanking' => $departmentRanking,
            'recentActivity' => $recentActivity,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'firstname' => $user->firstname ?? '',
                'lastname' => $user->lastname ?? '',
                'department' => $user->department ?? null,
                'departments' => $departmentNames,
            ],
        ];
    }

    /**
     * Get dashboard data for the admin view (Inertia).
     */
    public function dashboard()
    {
        $user = Auth::user();

        if (!$user) {
            return redirect()->route('login');
        }

        return Inertia::render('admin/Dashboard', $this->buildDashboardData($user));
    }

    /**
     * Get all departments with their article counts (for admin)
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function getAllDepartmentRankings()
    {
        $user = Auth::user();
        
        // Check if user has admin permission
        $hasAdminPermission = DB::table('access_controls')
            ->where('user_id', $user->id)
            ->whereIn('permission', ['user_management', 'admin'])
            ->exists();

        if (!$hasAdminPermission && $user->role !== 'admin') {
            return response()->json([
                'error' => 'Unauthorized. Admin access required.'
            ], 403);
        }

        // Get all departments with article counts using department slug matching.
        $departmentStats = Department::select(
            'departments.id',
            'departments.name',
            'departments.slug',
            DB::raw('COUNT(articles.id) as total'),
            DB::raw('SUM(CASE WHEN LOWER(articles.status) = "approved" THEN 1 ELSE 0 END) as approved'),
            DB::raw('SUM(CASE WHEN LOWER(articles.status) = "pending" THEN 1 ELSE 0 END) as pending'),
            DB::raw('SUM(CASE WHEN LOWER(articles.status) = "rejected" THEN 1 ELSE 0 END) as rejected')
        )
        ->leftJoin('news_articles as articles', 'departments.slug', '=', 'articles.department')
        ->groupBy('departments.id', 'departments.name', 'departments.slug')
        ->orderBy('total', 'desc')
        ->get()
        ->map(function ($dept, $index) {
            return [
                'id' => $dept->id,
                'name' => $dept->name,
                'slug' => $dept->slug,
                'total' => (int) $dept->total,
                'approved' => (int) $dept->approved,
                'pending' => (int) $dept->pending,
                'rejected' => (int) $dept->rejected,
                'rank' => $index + 1,
                'rankIcon' => $index === 0 ? 'ðŸ¥‡' : ($index === 1 ? 'ðŸ¥ˆ' : ($index === 2 ? 'ðŸ¥‰' : '#' . ($index + 1)))
            ];
        });

        return response()->json([
            'departmentStats' => $departmentStats,
            'totalDepartments' => $departmentStats->count()
        ]);
    }

    /**
     * Get article status counts for a specific department
     * 
     * @param string $departmentName
     * @return \Illuminate\Http\JsonResponse
     */
    public function getDepartmentStats($departmentName)
    {
        $user = Auth::user();
        
        // Check if user has access to this department using the stored department slug.
        $userDepartments = $user->departments()->pluck('departments.slug')->toArray();
        
        // Check if user has admin permission
        $hasAdminPermission = DB::table('access_controls')
            ->where('user_id', $user->id)
            ->whereIn('permission', ['user_management', 'admin'])
            ->exists();

        if (!in_array($departmentName, $userDepartments) && !$hasAdminPermission && $user->role !== 'admin') {
            return response()->json([
                'error' => 'Unauthorized access to this department'
            ], 403);
        }

        $articles = NewsArticle::where('department', $departmentName)->get();
        
        return response()->json([
            'department' => $departmentName,
            'stats' => [
                'total' => $articles->count(),
                'approved' => $articles->where('status', 'approved')->count(),
                'pending' => $articles->where('status', 'pending')->count(),
                'rejected' => $articles->where('status', 'rejected')->count()
            ],
            'articles' => $articles
        ]);
    }
}