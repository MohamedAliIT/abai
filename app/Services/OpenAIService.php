<?php

namespace App\Services;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\RequestException;
use Illuminate\Support\Facades\Log;

class OpenAIService
{
    private Client $client;
    /** OpenAI URL for chat completions */
    private const ENDPOINT = '/v1/chat/completions';

    public function __construct()
    {
        $this->client = new Client([
            'base_uri' => 'https://api.openai.com',     // ← root only
            'headers'  => [
                'Authorization' => 'Bearer ' . env('OPENAI_API_KEY'),
                'Content-Type'  => 'application/json',
            ],
            'timeout'  => 30,                           // good practice
        ]);
    }

    /**
     * Send the full conversation to OpenAI and return the assistant’s reply.
     *
     * @param  array<int, array{role:string,content:string}>  $conversation
     */
    public function chat(array $conversation): string
    {
        try {
            $response = $this->client->post(self::ENDPOINT, [
                'json' => [
                    'model'    => 'gpt-4o-mini',        // or any model you prefer
                    'messages' => $conversation,
                ],
            ]);

            $data  = json_decode($response->getBody()->getContents(), true);
            return $data['choices'][0]['message']['content']
                ?? 'Sorry, I could not process your request.';
        } catch (RequestException $e) {
            Log::error('OpenAI API request failed: ' . $e->getMessage());

            return 'There was an error processing your request. '
                 . 'Please try again later.';
        }
    }
}
