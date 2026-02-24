<?php

namespace App\Observers;

use App\Services\DiscordActivityLogNotifier;
use Spatie\Activitylog\Models\Activity;

class ActivityObserver
{
    public function created(Activity $activity): void
    {
        app(DiscordActivityLogNotifier::class)->send($activity);
    }
}
