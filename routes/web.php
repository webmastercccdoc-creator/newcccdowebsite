<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\NewsController;
use App\Http\Controllers\ArticlesController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PromotionsController;
use App\Http\Controllers\EventsController;
use App\Http\Controllers\ResearchController;
use App\Http\Controllers\SDGController; // Add this import
use Illuminate\Foundation\Application;
use App\Http\Controllers\EventParticipantController;
use App\Http\Controllers\UserAccessController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\AccountSettingsController;
use App\Http\Controllers\UrlShortenerController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\DepartmentController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\PopupController;
use App\Http\Controllers\TopLibraryUserController;
use App\Http\Controllers\NotificationController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ============================================
// PUBLIC ROUTES (No Authentication Required)
// ============================================

// Homepage
Route::get('/', [HomeController::class, 'index']);

// Login page (public)
Route::get('/login-page', function () {
    return app(AuthenticatedSessionController::class)->create();
})->name('login.page');

// ============================================
// URL SHORTENER ROUTES (Public)
// ============================================
Route::get('/campus-life', function () {
    return Inertia::render('content/Quicklinks/CampusLife');
})->name('campus-life');

Route::get('/campus-life', function () {
    return Inertia::render('content/Quicklinks/CampusLife');
})->name('campus-life');

Route::get('/incident-report', function () {
    return Inertia::render('content/Quicklinks/IncidentReport');
})->name('incident-report');

Route::get('/faculty-staff', function () {
    return Inertia::render('content/Quicklinks/FacultyStaff');
})->name('faculty-staff');

Route::get('/url-shortener', function () {
    return Inertia::render('content/Quicklinks/UrlShortener');
})->name('url.shortener');

Route::get('/guidance', function () {
    return Inertia::render('content/Quicklinks/GuidanceOffice');
})->name('quicklinks.guidance');

Route::get('/library', function () {
    return Inertia::render('content/Quicklinks/LibraryServices');
})->name('quicklinks.library');

Route::get('/nstp', function () {
    return Inertia::render('content/Quicklinks/NSTP');
})->name('quicklinks.nstp');

Route::get('/Strategic-Partnerships', function () {
    return Inertia::render('content/Quicklinks/StrategicPartnerships');
})->name('quicklinks.strategic-partnerships');

Route::get('/sas', function () {
    return Inertia::render('content/Quicklinks/SAS');
})->name('quicklinks.sas');

Route::get('/health', function () {
    return Inertia::render('content/Quicklinks/HealthServiceOffice');
})->name('quicklinks.health');

Route::get('/chre', function () {
    return Inertia::render('content/Quicklinks/CHRE');
})->name('quicklinks.CHRE');

Route::get('/ollpd', function () {
    return Inertia::render('content/Quicklinks/OLLPD');
})->name('quicklinks.ollpd');

Route::get('/research', function () {
    return Inertia::render('content/Research/ResearchInnovationTechnologyTransfer');
})->name('research');

Route::get('/research/higalaay', function () {
    return Inertia::render('content/Research/HigalaayJournal');
})->name('research.higalaay');

Route::get('/research/mindanao-journal', function () {
    return Inertia::render('content/Research/MindanaoJournal');
})->name('research.mindanao-journal');

Route::get('/oro-journal', function () {
    return Inertia::render('content/Research/OroJournal');
})->name('research.oro-journal');

// API endpoints for URL Shortener
Route::post('/shorten-url', [UrlShortenerController::class, 'shorten'])->name('url.shorten');
Route::post('/lookup-url', [UrlShortenerController::class, 'lookup'])->name('url.lookup');

// ============================================
// ABOUT PAGES
// ============================================
Route::get('/about', function () {
    return Inertia::render('content/About');
})->name('about');

Route::get('/about/cagayan-de-oro-city', function () {
    return Inertia::render('content/About/CagayanDeOroCity');
})->name('about.cagayan-de-oro-city');

Route::get('/about/mayors-message', function () {
    return Inertia::render('content/About/MayorMessage');
})->name('about.mayors-message');

Route::get('/about/mission-vision', function () {
    return Inertia::render('content/About/MissionVision');
})->name('about.mission-vision');

Route::get('/about/goals-core-values', function () {
    return Inertia::render('content/About/GoalsCore');
})->name('about.goals-core-values');

Route::get('/about/graduate-attributes', function () {
    return Inertia::render('content/About/GraduateAttributes');
})->name('about.graduate-attributes');

Route::get('/about/governing-board', function () {
    return Inertia::render('content/About/GoverningBoard');
})->name('about.governing-board');

Route::get('/about/organizational-chart', function () {
    return Inertia::render('content/About/OrgChart');
})->name('about.organizational-chart');

// ============================================
// OFFICES PAGES
// ============================================
Route::get('/offices/president', function () {
    return Inertia::render('content/Offices/PresidentUnit');
})->name('offices.president');

Route::get('/offices/vp-academic-affairs', function () {
    return Inertia::render('content/Offices/VPAcademics');
})->name('offices.vp-academic-affairs');

Route::get('/offices/vp-administration-finance', function () {
    return Inertia::render('content/Offices/VPAdminFinance');
})->name('offices.vp-administration-finance');

Route::get('/offices/vp-research-extension', function () {
    return Inertia::render('content/Offices/VPResearchExtension');
})->name('offices.vp-research-extension');

// ============================================
// ACADEMICS / PROGRAMS PAGES
// ============================================
Route::get('/programs', function () {
    return Inertia::render('content/Academics/AcademicProgrrams');
})->name('academics.programs');

Route::get('/programs/college-of-education', function () {
    return Inertia::render('content/Academics/CollegeEducation');
})->name('academics.college-of-education');

Route::get('/programs/college-of-business-and-management', function () {
    return Inertia::render('content/Academics/CollegeBusinessManagement');
})->name('academics.college-of-business-and-management');

Route::get('/programs/college-of-arts-and-sciences', function () {
    return Inertia::render('content/Academics/CollegeArtsSciences');
})->name('academics.college-of-arts-and-sciences');

Route::get('/programs/technical-skill-technology', function () {
    return Inertia::render('content/Academics/TechnicalSkillsTechnologyInstitute');
})->name('academics.technical-skill-technology');

// ============================================
// EXTENSION / EXTENSION PAGES
// ============================================
Route::get('/extension/programs', function () {
    return Inertia::render('content/Extension/ExtensionPrograms');
})->name('extension.programs');

Route::get('/extension/community', function () {
    return Inertia::render('content/Extension/CommunityExtension');
})->name('extension.community');

Route::get('/extension/outreach', function () {
    return Inertia::render('content/Extension/Outreach');
})->name('extension.outreach');

Route::get('/extension/advocacy', function () {
    return Inertia::render('content/Extension/Advocacy');
})->name('extension.advocacy');

Route::get('/extension/partners', function () {
    return Inertia::render('content/Extension/PartnersLinkages');
})->name('extension.partners');

// ============================================
// INTERNATIONALIZATION PAGES
// ============================================
Route::get('/internationalization/sdg', function () {
    return Inertia::render('content/internationalization/SDG');
})->name('internationalization.sdg');

Route::get('/internationalization/the', function () {
    return Inertia::render('content/internationalization/THE');
})->name('internationalization.the');

Route::get('/internationalization/ui-greenmetric', function () {
    return Inertia::render('content/internationalization/UIGreenMetric');
})->name('internationalization.ui-greenmetric');

Route::get('/internationalization/wuri', function () {
    return Inertia::render('content/internationalization/WURI');
})->name('internationalization.wuri');


// ============================================
// TOP LIBRARY USER (Public)
// ============================================
Route::get('/top-library-user', [TopLibraryUserController::class, 'show'])
    ->name('top-library-user.show');

Route::get('/api/top-library-user', [TopLibraryUserController::class, 'apiShow'])
    ->name('api.top-library-user.show');

// ============================================
// NEWS PAGES
// ============================================
Route::get('/article/latest', function () {
    return Inertia::render('content/article/LatestNews');
})->name('narticleews.latest');
Route::get('/article/latest', function () {
    return Inertia::render('content/article/LatestNews');
});

Route::get('/article/events', function () {
    return Inertia::render('content/article/UpcomingEvents');
})->name('article.events');
Route::get('/article/events', function () {
    return Inertia::render('content/article/UpcomingEvents');
});

Route::get('/article/news-letters', function () {
    return Inertia::render('content/article/NewsLetters');
})->name('article.news-letters');
Route::get('/article/news-letters', function () {
    return Inertia::render('content/article/NewsLetters');
});

Route::get('/events/{id}', function ($id) {
    return Inertia::render('content/article/ViewEvents', ['id' => $id]);
})->name('events.view');
Route::get('/article/events/{id}', function ($id) {
    return Inertia::render('content/article/ViewEvents', ['id' => $id]);
});

// ============================================
// PROMOTIONS PAGE (Public)
// ============================================
Route::get('/promotions', function () {
    return Inertia::render('admin/promotions/Promotions');
})->name('promotions');

// ============================================
// EVENTS PAGE (Public)
// ============================================
Route::get('/events', function () {
    return Inertia::render('admin/Events/Events');
})->name('events');


// ============================================
// CONTACT PAGE
// ============================================
Route::get('/contact-us', function () {
    return Inertia::render('content/Contact');
})->name('contact-us');

// ============================================
// ENROLL NOW PAGE
// ============================================
Route::get('/apply', function () {
    return Inertia::render('content/Enroll/EnrollNow');
})->name('apply');

// ============================================
// NEWS API ROUTES (Public)
// ============================================
Route::get('/news/{id}', [NewsController::class, 'show'])->name('news.show');
Route::get('/article/{id}', [NewsController::class, 'show']);
Route::get('/api/news', [NewsController::class, 'apiIndex']);
Route::get('/api/news/{id}', [NewsController::class, 'apiShow']);

// ============================================
// PROMOTIONS API ROUTES (Public)
// ============================================
Route::get('/api/promotions', [PromotionsController::class, 'apiIndex']);
Route::get('/api/promotions/{id}', [PromotionsController::class, 'apiShow']);

// ============================================
// FEATURED NEWS / PROMOTION DETAIL PAGE (Public)
// ============================================
Route::get('/featured-news/{id}', [PromotionsController::class, 'featuredShow'])
    ->name('featured-news.show');

// ============================================
// EVENTS API ROUTES (Public)
// ============================================
Route::get('/api/events', [EventsController::class, 'apiIndex']);
Route::get('/api/events/{id}', [EventsController::class, 'apiShow']);
Route::post('/api/events/{eventId}/register', [EventParticipantController::class, 'publicStore'])->name('api.events.register');
Route::get('/api/events/active', [EventsController::class, 'getActiveEvents']);
Route::get('/api/events/status-counts', [EventsController::class, 'getStatusCounts']);

// Research API Routes
Route::get('/api/research', [ResearchController::class, 'apiIndex']);
Route::get('/api/research/{id}', [ResearchController::class, 'show']);

// ============================================
// POPUP API ROUTE (Public)
// ============================================
Route::get('/api/popup', [PopupController::class, 'show']);

// ============================================
// ADMIN ROUTES (Requires Authentication)
// ============================================
Route::middleware(['auth'])->group(function () {

    Route::patch('/api/notifications/{notificationId}/read', [NotificationController::class, 'markAsRead'])
        ->whereUuid('notificationId')
        ->name('notifications.read');

    Route::get('/admin/library/top-library-user', [TopLibraryUserController::class, 'adminShow'])
        ->name('admin.library.top-library-user');

    // ============================================
    // DASHBOARD ROUTES
    // ============================================
    // Dashboard View (Inertia)
    Route::get('/dashboard', [DashboardController::class, 'dashboard'])->name('dashboard');
    Route::get('/admin/dashboard', [DashboardController::class, 'dashboard'])->name('admin.dashboard');
    Route::get('/admin/settings', [SettingsController::class, 'index'])->name('admin.settings');
    Route::get('/admin/account-settings', [AccountSettingsController::class, 'index'])->name('admin.account-settings');
    Route::patch('/admin/account-settings', [AccountSettingsController::class, 'update'])->name('admin.account-settings.update');
    Route::get('/admin/shorten-url', [UrlShortenerController::class, 'index'])->name('admin.shorten-url');
    Route::get('/admin/shorten-url/list', [UrlShortenerController::class, 'list'])->name('admin.shorten-url.list');
    Route::get('/admin/shorten-url/status-counts', [UrlShortenerController::class, 'urlStatusCounts'])->name('admin.shorten-url.status-counts');
    Route::post('/admin/shorten-url', [UrlShortenerController::class, 'shorten'])->name('admin.shorten-url.store');
    Route::put('/admin/shorten-url/{id}', [UrlShortenerController::class, 'update'])->name('admin.shorten-url.update');
    Route::put('/admin/shorten-url/{id}/status', [UrlShortenerController::class, 'updateStatus'])->name('admin.shorten-url.status');
    Route::delete('/admin/shorten-url/{id}', [UrlShortenerController::class, 'destroy'])->name('admin.shorten-url.destroy');

    // Dashboard API Endpoints
    Route::get('/api/dashboard/stats', [DashboardController::class, 'getStats']);
    Route::get('/api/dashboard/departments', [DashboardController::class, 'getAllDepartmentRankings']);
    Route::get('/api/dashboard/department/{departmentName}', [DashboardController::class, 'getDepartmentStats']);

    // Admin Dashboard (legacy)
    Route::get('/admin', function () {
        return Inertia::render('admin/Dashboard');
    })->name('admin');

    // ============================================
    // ARTICLES MANAGEMENT ROUTES
    // ============================================
    Route::get('/admin/articles', [ArticlesController::class, 'index'])->name('admin.articles');
    Route::get('/admin/approve-articles', [ArticlesController::class, 'approve'])->name('admin.approve-articles');

    // SDG Suggestion Route - Now using SDGController
    Route::post('/admin/articles/suggest-sdgs', [SDGController::class, 'suggestSDGs'])->name('admin.articles.suggest-sdgs');

    // Article CRUD Routes
    Route::post('/admin/articles', [ArticlesController::class, 'store'])->name('admin.articles.store');
    Route::get('/admin/articles/status-counts', [ArticlesController::class, 'articleStatusCounts'])->name('admin.articles.status-counts');
    Route::get('/admin/articles/{article}', [ArticlesController::class, 'show'])->name('admin.articles.show');
    Route::put('/admin/articles/{article}', [ArticlesController::class, 'update'])->name('admin.articles.update');
    Route::delete('/admin/articles/{article}', [ArticlesController::class, 'destroy'])->name('admin.articles.destroy');
    Route::put('/admin/articles/{article}/approve', [ArticlesController::class, 'approveArticle'])->name('admin.articles.approve');
    Route::put('/admin/articles/{article}/reject', [ArticlesController::class, 'rejectArticle'])->name('admin.articles.reject');
    Route::put('/admin/articles/{article}/restore', [ArticlesController::class, 'restoreArticle'])->name('admin.articles.restore');
    Route::put('/admin/articles/{article}/archive', [ArticlesController::class, 'archiveArticle'])->name('admin.articles.archive');


    // ============================================
    // TOP LIBRARY USER MANAGEMENT ROUTES (Admin)
    // ============================================
    Route::get('/admin/top-library-user', [TopLibraryUserController::class, 'edit'])
        ->name('admin.top-library-user');
    Route::post('/admin/top-library-user', [TopLibraryUserController::class, 'storeOrUpdate'])
        ->name('admin.top-library-user.save');
    Route::delete('/admin/top-library-user/{topLibraryUser}/photo', [TopLibraryUserController::class, 'removePhoto'])
        ->name('admin.top-library-user.remove-photo');
    Route::delete('/admin/top-library-user/{topLibraryUser}/archive', [TopLibraryUserController::class, 'archive'])
        ->name('admin.top-library-user.archive');
    Route::get('/admin/top-library-user/history', [TopLibraryUserController::class, 'history'])
        ->name('admin.top-library-user.history');

        
    // ============================================
    // PROMOTIONS MANAGEMENT ROUTES (Admin)
    // ============================================
    Route::get('/admin/promotions', [PromotionsController::class, 'index'])->name('admin.promotions');
    Route::post('/admin/promotions', [PromotionsController::class, 'store'])->name('admin.promotions.store');
    Route::get('/admin/promotions/{id}', [PromotionsController::class, 'show'])->name('admin.promotions.show');
    Route::put('/admin/promotions/{id}', [PromotionsController::class, 'update'])->name('admin.promotions.update');
    Route::put('/admin/promotions/{id}/status', [PromotionsController::class, 'toggleStatus'])->name('admin.promotions.toggle-status');
    Route::delete('/admin/promotions/{id}', [PromotionsController::class, 'destroy'])->name('admin.promotions.destroy');
    Route::delete('/admin/promotions/bulk', [PromotionsController::class, 'bulkDelete'])->name('admin.promotions.bulk-delete');

    // ============================================
    // RESEARCH MANAGEMENT ROUTES (Admin)
    // ============================================
    Route::get('/admin/research', [ResearchController::class, 'index'])->name('admin.research');
    Route::post('/admin/research', [ResearchController::class, 'store'])->name('admin.research.store');
    Route::get('/admin/research/{id}', [ResearchController::class, 'show'])->name('admin.research.show');
    Route::put('/admin/research/{id}', [ResearchController::class, 'update'])->name('admin.research.update');
    Route::delete('/admin/research/{id}', [ResearchController::class, 'destroy'])->name('admin.research.destroy');

    // ============================================
    // POPUP / ANNOUNCEMENT SETTINGS (Admin)
    // ============================================
    Route::get('/admin/popup', [PopupController::class, 'show'])->name('admin.popup.show');
    Route::post('/admin/popup', [PopupController::class, 'update'])->name('admin.popup.update');

    // ============================================
    // EVENTS MANAGEMENT ROUTES (Admin)
    // ============================================
    Route::get('/admin/events', [EventsController::class, 'index'])->name('admin.events');
    Route::post('/admin/events', [EventsController::class, 'store'])->name('admin.events.store');
    Route::get('/admin/events/{id}', [EventsController::class, 'show'])->name('admin.events.show');
    Route::put('/admin/events/{id}', [EventsController::class, 'update'])->name('admin.events.update');
    Route::put('/admin/events/{id}/status', [EventsController::class, 'toggleStatus'])->name('admin.events.toggle-status');
    Route::put('/admin/events/{id}/complete', [EventsController::class, 'complete'])->name('admin.events.complete');
    Route::delete('/admin/events/{id}', [EventsController::class, 'destroy'])->name('admin.events.destroy');
    Route::delete('/admin/events/bulk', [EventsController::class, 'bulkDelete'])->name('admin.events.bulk-delete');

    // ============================================
    // EVENT PARTICIPANTS ROUTES
    // ============================================
    Route::prefix('admin/events/{eventId}/participants')->group(function () {
        Route::get('/', [EventParticipantController::class, 'index']);

        Route::post('/', [EventParticipantController::class, 'store']);

        // Static routes must come before /{participantId}
        Route::post('/bulk', [EventParticipantController::class, 'bulkStore']);
        Route::get('/stats', [EventParticipantController::class, 'getStats']);
        Route::get('/export', [EventParticipantController::class, 'export']);

        // Dynamic route must be last
        Route::get('/{participantId}', [EventParticipantController::class, 'show']);
        Route::put('/{participantId}', [EventParticipantController::class, 'update']);
        Route::put('/{participantId}/status', [EventParticipantController::class, 'updateStatus']);
        Route::delete('/{participantId}', [EventParticipantController::class, 'destroy']);
    });

    // ============================================
    // USER MANAGEMENT ROUTES
    // ============================================
    Route::get('/admin/usersmanagement', [AdminController::class, 'users'])->name('admin.usersmanagement');

    // User CRUD Operations
    Route::post('/admin/users', [AdminController::class, 'store'])->name('admin.users.store');
    Route::put('/admin/users/{id}', [AdminController::class, 'update'])->name('admin.users.update');
    Route::delete('/admin/users/{id}', [AdminController::class, 'destroy'])->name('admin.users.destroy');
    Route::get('/admin/users/{id}', [AdminController::class, 'show'])->name('admin.users.show');

    // ============================================
    // DEPARTMENT ROUTES
    // ============================================
    Route::get('/admin/departments', [DepartmentController::class, 'index'])->name('admin.departments');
    Route::post('/admin/departments', [DepartmentController::class, 'store'])->name('admin.departments.store');
    Route::get('/admin/departments/{id}', [DepartmentController::class, 'show'])->name('admin.departments.show');
    Route::put('/admin/departments/{id}', [DepartmentController::class, 'update'])->name('admin.departments.update');
    Route::delete('/admin/departments/{id}', [DepartmentController::class, 'destroy'])->name('admin.departments.destroy');
    Route::get('/admin/departments/options', [DepartmentController::class, 'getOptions'])->name('admin.departments.options');

    // User Roles (if needed)
    Route::get('/admin/user-roles', [AdminController::class, 'getUserRoles'])->name('admin.user-roles');

    // ============================================
    // USER ACCESS CONTROL ROUTES
    // ============================================
    Route::get('/user/departments', [UserAccessController::class, 'getUserAccessibleDepartments']);
    Route::get('/user/articles', [UserAccessController::class, 'getUserArticles']);
    Route::get('/user/permissions', [UserAccessController::class, 'getUserPermissions']);
    Route::get('/user/profile', [UserAccessController::class, 'getUserProfile']);
    Route::get('/user/check-menu/{menuId}', [UserAccessController::class, 'checkMenuAccess']);
    Route::get('/user/has-permission/{permission}', [UserAccessController::class, 'hasPermission']);
    Route::post('/user/has-any-permission', [UserAccessController::class, 'hasAnyPermission']);
    Route::get('/user/all-departments/{userId?}', [UserAccessController::class, 'getAllDepartmentsWithAccess']);
});

Route::post('/api/contact', [ContactController::class, 'send'])
    ->name('contact.send');

// ============================================
// AUTHENTICATION ROUTES
// ============================================
require __DIR__.'/auth.php';

// Downloadable Forms
Route::get('/downloadable-forms', function () {
    return Inertia::render('content/Quicklinks/DownloadableForms');
})->name('downloadable-forms');

// Public short URL redirect. Keep this after auth routes so /login is not captured as a short code.
Route::get('/s/{shortCode}', [UrlShortenerController::class, 'redirect'])
    ->where('shortCode', '[A-Za-z0-9_-]+')
    ->name('url.redirect.short');

Route::get('/{shortCode}', [UrlShortenerController::class, 'redirect'])
    ->where('shortCode', '[A-Za-z0-9_-]+')
    ->name('url.redirect');