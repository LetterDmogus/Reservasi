<?php

use App\Services\DiscordActivityLogNotifier;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Spatie\Activitylog\Models\Activity;
use Tests\TestCase;

uses(TestCase::class);

test('it sends activity log to discord when webhook is configured', function () {
    config()->set('services.discord.activity_webhook_url', 'https://discord.test/api/webhooks/123');

    Http::fake();

    $activity = new Activity([
        'description' => 'updated category',
        'event' => 'updated',
        'log_name' => 'default',
    ]);
    $activity->created_at = Carbon::parse('2026-02-24 10:00:00');

    app(DiscordActivityLogNotifier::class)->send($activity);

    Http::assertSent(function ($request) {
        return $request->url() === 'https://discord.test/api/webhooks/123'
            && data_get($request->data(), 'embeds.0.title') === 'New Activity Log'
            && data_get($request->data(), 'embeds.0.fields.0.name') === 'Description';
    });
});

test('it does not send activity log to discord when webhook is not configured', function () {
    config()->set('services.discord.activity_webhook_url', null);

    Http::fake();

    $activity = new Activity([
        'description' => 'created user',
        'event' => 'created',
        'log_name' => 'default',
    ]);

    app(DiscordActivityLogNotifier::class)->send($activity);

    Http::assertNothingSent();
});
