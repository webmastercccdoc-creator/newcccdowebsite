<?php

namespace App\Http\Controllers;

use App\Models\TopLibraryUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;

class TopLibraryUserController extends Controller
{
    /**
     * Display the current top library user (public view).
     */
    public function show(Request $request)
    {
        return Inertia::render('admin/library/TopLibraryUser', [
            'topUsers' => $this->publicTopUsers(),
        ]);
    }

    public function apiShow()
    {
        return response()->json([
            'data' => $this->publicTopUsers(),
        ]);
    }

    /**
     * Display the top library user within the admin layout.
     */
    public function adminShow(Request $request)
    {
        $this->authorizeLibraryAccess($request);

        return Inertia::render('admin/library/AddTopLibraryUser', [
            'topUsers' => $this->allTopUsers(),
            'currentMonthCount' => $this->currentMonthTopUsers()->count(),
            'previousMonthCount' => $this->previousMonthTopUsers()->count(),
        ]);
    }

    /**
     * Show the management form with existing record (if any).
     */
    public function edit(Request $request)
    {
        $this->authorizeLibraryAccess($request);

        return Inertia::render('admin/library/AddTopLibraryUser', [
            'topUsers' => $this->allTopUsers(),
            'currentMonthCount' => $this->currentMonthTopUsers()->count(),
            'previousMonthCount' => $this->previousMonthTopUsers()->count(),
        ]);
    }

    /**
     * Create or update the top user for the current month.
     */
    public function storeOrUpdate(Request $request)
    {
        $this->authorizeLibraryAccess($request);

        $validator = Validator::make($request->all(), [
            'id'             => 'nullable|integer|exists:top_library_users,id',
            'name'           => 'required|string|max:255',
            'books_borrowed' => 'required|integer|min:0',
            'user_id'        => 'nullable|exists:users,id',
            'photo'          => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'month'          => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return back()->withErrors($validator)->withInput();
        }

        $data = $validator->validated();
        $month = isset($data['month'])
            ? \Carbon\Carbon::parse($data['month'])->startOfMonth()->toDateString()
            : now()->startOfMonth()->toDateString();

        $record = isset($data['id'])
            ? TopLibraryUser::findOrFail($data['id'])
            : new TopLibraryUser();

        $existingCount = TopLibraryUser::whereDate('month', $month)
            ->where('is_active', true)
            ->where('id', '!=', $record->id ?? 0)
            ->count();
        if ($existingCount >= 4) {
            return back()
                ->withErrors(['limit' => 'You can add up to 4 top users for each month.'])
                ->withInput();
        }

        if (!$record->exists && TopLibraryUser::query()
            ->whereDate('month', '<', $month)
            ->where('is_active', true)
            ->exists()) {
            return back()
                ->withErrors(['previous_users' => 'Archive all previous top users before adding users for this month.'])
                ->withInput();
        }

        $oldPhotoPath = $record->photo_path;
        $photoPath = $oldPhotoPath;
        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('top-users', 'public');
        }

        $record->fill([
            'user_id' => $data['user_id'] ?? null,
            'name' => $data['name'],
            'photo_path' => $photoPath,
            'books_borrowed' => $data['books_borrowed'],
            'month' => $month,
            'is_active' => $record->exists ? $record->is_active : true,
        ]);
        $record->save();

        if ($request->hasFile('photo') && $oldPhotoPath) {
            Storage::disk('public')->delete($oldPhotoPath);
        }

        return back()->with('success', 'Top library user saved successfully.');
    }

    /**
     * Remove the photo of the current top user.
     */
    public function removePhoto(Request $request, TopLibraryUser $topLibraryUser)
    {
        $this->authorizeLibraryAccess($request);

        if ($topLibraryUser->photo_path) {
            Storage::disk('public')->delete($topLibraryUser->photo_path);
            $topLibraryUser->update(['photo_path' => null]);
        }

        return back()->with('success', 'Photo removed.');
    }

    /**
     * Archive a top user while preserving the database record.
     */
    public function archive(Request $request, TopLibraryUser $topLibraryUser)
    {
        $this->authorizeLibraryAccess($request);

        if ($topLibraryUser->photo_path) {
            Storage::disk('public')->delete($topLibraryUser->photo_path);
        }

        $topLibraryUser->update([
            'photo_path' => null,
            'is_active' => false,
        ]);

        return back()->with('success', 'Top library user archived. The record has been kept.');
    }

    private function currentMonthTopUsers()
    {
        return TopLibraryUser::currentMonth()
            ->orderByDesc('books_borrowed')
            ->orderBy('id')
            ->limit(4)
            ->get();
    }

    private function previousMonthTopUsers()
    {
        return TopLibraryUser::query()
            ->whereDate('month', '<', now()->startOfMonth()->toDateString())
            ->where('is_active', true);
    }

    private function allTopUsers()
    {
        return TopLibraryUser::query()
            ->orderByDesc('month')
            ->orderByDesc('books_borrowed')
            ->orderBy('id')
            ->get();
    }

    private function publicTopUsers()
    {
        return TopLibraryUser::query()
            ->where('is_active', true)
            ->orderByDesc('month')
            ->orderByDesc('books_borrowed')
            ->orderBy('id')
            ->get([
                'id',
                'user_id',
                'name',
                'photo_path',
                'books_borrowed',
                'month',
                'is_active',
            ]);
    }

    private function authorizeLibraryAccess(Request $request): void
    {
        $hasLibraryPermission = DB::table('access_controls')
            ->where('user_id', $request->user()->id)
            ->where('permission', 'content')
            ->exists();
        abort_unless($hasLibraryPermission, 403);
    }
}