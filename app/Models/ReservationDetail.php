<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use App\Concerns\HasUserStamps;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Activitylog\LogOptions;

class ReservationDetail extends Model
{
    use SoftDeletes, LogsActivity;
    use HasUserStamps;

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logFillable()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs();
    }
    protected $table = "reservation_details";
    protected $fillable = [
        'reservation_id',
        'asset_unit_id',
        'quantity',
        'start_date',
        'end_date',
        'actual_return_date',
        'initial_condition',
        'return_condition',
        'fine_amount',
        'created_by',
        'updated_by',
    ];

    public function reservation()
    {
        return $this->belongsTo(Reservation::class);
    }

    public function assetUnit()
    {
        return $this->belongsTo(AssetUnit::class);
    }

}
