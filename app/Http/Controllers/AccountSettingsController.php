<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class AccountSettingsController extends Controller
{
    public function index()
    {
        return Inertia::render('admin/AccountSettings');
    }

    public function update(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
            'profile_photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'email_notifications' => ['sometimes', 'boolean'],
        ]);

        $user = $request->user();
        $oldPhotoPath = $user->profile_photo_path;
        $newPhotoPath = null;

        if ($request->hasFile('profile_photo')) {
            $newPhotoPath = $request->file('profile_photo')->store('profile-photos', 'public');

            if (!$newPhotoPath) {
                throw new \RuntimeException('Unable to store the uploaded profile photo.');
            }

            $user->profile_photo_path = $newPhotoPath;
        }

        $user->name = $validated['name'];
        if (array_key_exists('email_notifications', $validated)) {
            $user->email_notifications = $validated['email_notifications'];
        }

        if (!empty($validated['password'])) {
            $user->password = $validated['password'];
        }

        $user->save();

        if ($newPhotoPath && $oldPhotoPath) {
            Storage::disk('public')->delete($oldPhotoPath);
        }

        return response()->json([
            'message' => 'Account settings updated successfully.',
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
                'profile_photo_url' => $user->profile_photo_url,
                'email_notifications' => $user->email_notifications,
            ],
        ]);
    }
}
