<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Spatie\Activitylog\Models\Activity;
use Throwable;

class DiscordActivityLogNotifier
{
    public function send(Activity $activity): void
    {
        $webhookUrl = config('services.discord.activity_webhook_url');

        if (blank($webhookUrl)) {
            return;
        }

        $payload = [
            'username' => config('app.name') . ' Activity Log',
            'embeds' => [[
                'title' => 'New Activity Log',
                'color' => 5814783,
                'fields' => [
                    [
                        'name' => 'Description',
                        'value' => $this->limit($activity->description ?: '-'),
                    ],
                    [
                        'name' => 'Event',
                        'value' => $this->limit($activity->event ?: '-'),
                        'inline' => true,
                    ],
                    [
                        'name' => 'Log Name',
                        'value' => $this->limit($activity->log_name ?: '-'),
                        'inline' => true,
                    ],
                    [
                        'name' => 'Actor',
                        'value' => $this->resolveCauser($activity),
                        'inline' => true,
                    ],
                    [
                        'name' => 'Subject',
                        'value' => $this->resolveSubject($activity),
                        'inline' => true,
                    ],
                ],
                'timestamp' => $activity->created_at?->toIso8601String(),
            ]],
        ];

        try {
            Http::asJson()
                ->timeout(5)
                ->post($webhookUrl, $payload)
                ->throw();
        } catch (Throwable $e) {
            Log::warning('Failed to send activity log to Discord webhook.', [
                'error' => $e->getMessage(),
                'activity_id' => $activity->id,
            ]);
        }
    }

    protected function resolveCauser(Activity $activity): string
    {
        $causer = $activity->causer;

        if (! $causer) {
            return '-';
        }

        $name = $causer->name ?? $causer->email ?? class_basename($causer);

        return $this->limit(sprintf('%s (ID: %s)', $name, (string) $causer->getKey()));
    }

    protected function resolveSubject(Activity $activity): string
    {
        $subject = $activity->subject;

        if (! $subject) {
            return '-';
        }

        return $this->limit(sprintf('%s (ID: %s)', class_basename($subject), (string) $subject->getKey()));
    }

    protected function limit(string $value): string
    {
        return Str::limit($value, 1024, '...');
    }
}
