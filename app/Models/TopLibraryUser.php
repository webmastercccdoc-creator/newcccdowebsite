<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class TopLibraryUser extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'name',
        'photo_path',
        'books_borrowed',
        'month',
        'is_active',
    ];

    protected $casts = [
        'month'         => 'date',
        'is_active'     => 'boolean',
        'books_borrowed'=> 'integer',
    ];

    protected $appends = ['photo_url'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Accessor for photo URL
    public function getPhotoUrlAttribute(): ?string
    {
        return $this->photo_path
            ? asset('storage/' . $this->photo_path)
            : null;
    }

    // Scope: current month's active top user
    public function scopeCurrentMonth(Builder $query): Builder
    {
        return $query->whereDate('month', now()->startOfMonth()->toDateString())
                     ->where('is_active', true);
    }
}