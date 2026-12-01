<?php

namespace App\Http\Controllers;

use App\Models\Research;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class ResearchController extends Controller
{
    /**
     * Display the admin research page.
     */
    public function index()
    {
        return Inertia::render('admin/research/Research');
    }

    /**
     * Return JSON list of research records for the admin page.
     */
    public function apiIndex(Request $request)
    {
        try {
            $query = Research::query();

            if ($request->filled('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'LIKE', "%{$search}%")
                        ->orWhere('description', 'LIKE', "%{$search}%")
                        ->orWhere('author', 'LIKE', "%{$search}%")
                        ->orWhere('doi', 'LIKE', "%{$search}%");
                });
            }

            if ($request->filled('status') && $request->status !== 'all') {
                $query->where('status', $request->status);
            }

            $research = $query->orderByDesc('created_at')
                ->get()
                ->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'title' => $item->title,
                        'description' => $item->description,
                        'author' => $item->author,
                        'researcher' => $item->author,
                        'doi' => $item->doi,
                        'year' => $item->year,
                        'status' => $item->status,
                        'pdf_file_path' => $item->pdf_file_path,
                        'pdf_file_url' => $item->pdf_file_url,
                        'created_at' => $item->created_at,
                        'updated_at' => $item->updated_at,
                    ];
                });

            return response()->json($research);
        } catch (\Exception $e) {
            \Log::error('Error fetching research: ' . $e->getMessage());

            return response()->json([
                'error' => 'Failed to fetch research',
                'message' => 'Unable to load research records.'
            ], 500);
        }
    }

    /**
     * Store a newly created research record.
     */
    public function store(Request $request)
    {
        if (!$this->hasPermission('research')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized: You do not have permission to create research records'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'author' => 'nullable|string|max:255',
            'doi' => 'nullable|string|max:255',
            'year' => 'nullable|integer|min:1900|max:' . (date('Y') + 1),
            'status' => 'nullable|in:ongoing,completed,planned',
            'pdf_file' => 'nullable|file|mimes:pdf|max:10240',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $pdfFilePath = $this->storePdfFile($request);

            $research = Research::create([
                'title' => $request->title,
                'description' => $request->description,
                'author' => $request->author,
                'doi' => $request->doi,
                'year' => $request->year,
                'status' => $request->status ?? Research::STATUS_ONGOING,
                'pdf_file_path' => $pdfFilePath,
                'created_by' => auth()->id(),
            ]);

            return response()->json([
                'message' => 'Research created successfully',
                'research' => $research
            ], 201);
        } catch (\Exception $e) {
            \Log::error('Error creating research: ' . $e->getMessage());

            return response()->json([
                'error' => 'Failed to create research',
                'message' => 'Unable to create research record.'
            ], 500);
        }
    }

    /**
     * Display the specified research record.
     */
    public function show($id)
    {
        try {
            $research = Research::findOrFail($id);

            return response()->json([
                'id' => $research->id,
                'title' => $research->title,
                'description' => $research->description,
                'author' => $research->author,
                'researcher' => $research->author,
                'doi' => $research->doi,
                'year' => $research->year,
                'status' => $research->status,
                'pdf_file_path' => $research->pdf_file_path,
                'pdf_file_url' => $research->pdf_file_url,
                'created_at' => $research->created_at,
                'updated_at' => $research->updated_at,
            ]);
        } catch (\Exception $e) {
            \Log::error('Error fetching research: ' . $e->getMessage());

            return response()->json([
                'error' => 'Research not found'
            ], 404);
        }
    }

    /**
     * Update the specified research record.
     */
    public function update(Request $request, $id)
    {
        if (!$this->hasPermission('research')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized: You do not have permission to update research records'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'author' => 'nullable|string|max:255',
            'doi' => 'nullable|string|max:255',
            'year' => 'nullable|integer|min:1900|max:' . (date('Y') + 1),
            'status' => 'nullable|in:ongoing,completed,planned',
            'pdf_file' => 'nullable|file|mimes:pdf|max:10240',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $research = Research::findOrFail($id);

            $data = [
                'title' => $request->title,
                'description' => $request->description,
                'author' => $request->author,
                'doi' => $request->doi,
                'year' => $request->year,
                'status' => $request->status ?? $research->status,
                'updated_by' => auth()->id(),
            ];

            if ($request->hasFile('pdf_file')) {
                $this->deletePdfFile($research->pdf_file_path);
                $data['pdf_file_path'] = $this->storePdfFile($request);
            }

            $research->update($data);

            return response()->json([
                'message' => 'Research updated successfully',
                'research' => $research->fresh()
            ]);
        } catch (\Exception $e) {
            \Log::error('Error updating research: ' . $e->getMessage());

            return response()->json([
                'error' => 'Failed to update research',
                'message' => 'Unable to update research record.'
            ], 500);
        }
    }

    /**
     * Remove the specified research record.
     */
    public function destroy($id)
    {
        if (!$this->hasPermission('research')) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized: You do not have permission to delete research records'
            ], 403);
        }

        try {
            $research = Research::findOrFail($id);
            $this->deletePdfFile($research->pdf_file_path);
            $research->delete();

            return response()->json([
                'message' => 'Research deleted successfully'
            ]);
        } catch (\Exception $e) {
            \Log::error('Error deleting research: ' . $e->getMessage());

            return response()->json([
                'error' => 'Failed to delete research',
                'message' => 'Unable to delete research record.'
            ], 500);
        }
    }

    private function storePdfFile(Request $request): ?string
    {
        if (!$request->hasFile('pdf_file')) {
            return null;
        }

        $file = $request->file('pdf_file');
        $filename = Str::slug($request->title ?: 'research') . '-pdf-' . time() . '.' . $file->getClientOriginalExtension();

        return Storage::disk('public')->putFileAs('research', $file, $filename);
    }

    private function deletePdfFile(?string $path): void
    {
        if ($path) {
            Storage::disk('public')->delete($path);
        }
    }

    private function hasPermission($permission)
    {
        $user = Auth::user();

        if (!$user) {
            return false;
        }

        return DB::table('access_controls')
            ->where('user_id', $user->id)
            ->where('permission', $permission)
            ->exists();
    }
}
