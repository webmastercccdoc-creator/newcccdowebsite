<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Research extends Model
{
    use HasFactory;

    protected $table = 'research';

    protected $fillable = [
        'title',
        'description',
        'author',
        'doi',
        'year',
        'status',
        'pdf_file_path',
        'created_by',
        'updated_by',
    ];

    public const STATUS_ONGOING = 'ongoing';
    public const STATUS_COMPLETED = 'completed';
    public const STATUS_PLANNED = 'planned';

    public static function getStatuses(): array
    {
        return [
            self::STATUS_ONGOING,
            self::STATUS_COMPLETED,
            self::STATUS_PLANNED,
        ];
    }

    public function getPdfFileUrlAttribute(): ?string
    {
        if (!$this->pdf_file_path) {
            return null;
        }

        return asset('storage/' . $this->pdf_file_path);
    }

    public function scopeOngoing($query)
    {
        return $query->where('status', self::STATUS_ONGOING);
    }

    public function scopeCompleted($query)
    {
        return $query->where('status', self::STATUS_COMPLETED);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}