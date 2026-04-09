<?php
// app/Services/EventbriteService.php

namespace App\Services;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\GuzzleException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class EventbriteService
{
    /* ── Config ─────────────────────────────────────────────────────── */
    private const BASE_URI      = 'https://www.eventbriteapi.com';
    private const CACHE_MINUTES = 1;   // keep draft changes almost realtime

    private Client $client;

    public function __construct()
    {
        $this->client = new Client([
            'base_uri' => self::BASE_URI,
            'headers'  => [
                'Authorization' => 'Bearer ' . config('services.eventbrite.token'),
                'Accept'        => 'application/json',
            ],
            'timeout'  => 10,
        ]);
    }

    /**
     * Bring back *your* events (live **and** draft).
     *
     * Uses /v3/users/me/events so you see drafts that aren't public yet.
     * If the user endpoint returns 404 (some brand-new accounts), we fall
     * back to /v3/events/search/ with the same location filter.
     *
     * @param  array  $params  Extra query params (status, location, …)
     * @return array           Normalised array of events
     */
    public function myEvents(array $params = []): array
    {
        $defaults = [
            'status'    => 'live,draft',
            'expand'    => 'venue,logo',
            'page_size' => 50,
            'sort_by'   => 'date',
        ];

        $query    = array_merge($defaults, $params);
        $cacheKey = 'eb.myevents.' . md5(json_encode($query));

        return Cache::remember($cacheKey, now()->addMinutes(self::CACHE_MINUTES), function () use ($query) {
            /* ───── try user-level endpoint first ───── */
            try {
                $res  = $this->client->get('/v3/users/me/events/', ['query' => $query]);
                $body = json_decode($res->getBody(), true);
                return $body['events'] ?? [];
            } catch (GuzzleException $e) {
                /* 404 happens on accounts with no organiser yet */
                if ($e->getCode() !== 404) {
                    Log::warning('Eventbrite /users/me/events failed', [
                        'code'  => $e->getCode(),
                        'msg'   => $e->getMessage(),
                    ]);
                }
            }

            /* ───── fallback: public search (will NOT include drafts) ─── */
            try {
                $fallbackQuery = array_merge($query, [
                    'status'            => 'live',
                    'location.address'  => 'United Arab Emirates', // example
                ]);

                $res  = $this->client->get('/v3/events/search/', ['query' => $fallbackQuery]);
                $body = json_decode($res->getBody(), true);
                return $body['events'] ?? [];
            } catch (GuzzleException $e) {
                Log::error('Eventbrite search fallback failed', [
                    'code'  => $e->getCode(),
                    'msg'   => $e->getMessage(),
                ]);
                return [];
            }
        });
    }
}
