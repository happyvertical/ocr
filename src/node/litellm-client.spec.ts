/**
 * Exercises LiteLLMProvider through the real @happyvertical/ai client.
 * litellm.spec.ts mocks that client, so it cannot see request-shape changes.
 */
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, afterEach, beforeAll, expect, test, vi } from 'vitest';
import { LiteLLMProvider } from './litellm';

const image = Buffer.concat([
  Buffer.from('89504e470d0a1a0a', 'hex'),
  Buffer.alloc(200, 7),
]);
let server: Server;
let baseUrl: string;
let requests: Array<{ url?: string; body: Record<string, unknown> }> = [];

beforeAll(async () => {
  server = createServer(async (request, response) => {
    let body = '';
    for await (const chunk of request) body += chunk;
    requests.push({ url: request.url, body: JSON.parse(body) });
    response.setHeader('content-type', 'application/json');
    response.end(
      JSON.stringify({
        id: 'test',
        object: 'chat.completion',
        created: 1,
        model: 'test',
        choices: [
          {
            index: 0,
            message: { role: 'assistant', content: 'Hello' },
            // biome-ignore lint/style/useNamingConvention: OpenAI API format
            finish_reason: 'stop',
          },
        ],
      }),
    );
  });
  await new Promise<void>((resolve) =>
    server.listen(0, '127.0.0.1', () => resolve()),
  );
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}/v1`;
});

afterEach(() => {
  requests = [];
  vi.unstubAllEnvs();
});

afterAll(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test.each([undefined, 'responses'])(
  'sends images to Chat Completions when HAVE_AI_API is %s',
  async (api) => {
    vi.stubEnv('HAVE_AI_API', api);
    const provider = new LiteLLMProvider({
      baseUrl,
      authType: 'api_key',
      apiKey: 'test-key',
      model: 'gpt-4o',
    });

    const result = await provider.performOCR([{ data: image }]);

    expect(result.text).toBe('Hello');
    expect(requests).toHaveLength(1);
    expect(requests[0].url).toBe('/v1/chat/completions');
    expect(requests[0].body).toMatchObject({
      model: 'gpt-4o',
      // biome-ignore lint/style/useNamingConvention: OpenAI API format
      max_tokens: 4096,
      temperature: 0.1,
      messages: [
        { role: 'system' },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              // biome-ignore lint/style/useNamingConvention: OpenAI API format
              image_url: {
                url: `data:image/png;base64,${image.toString('base64')}`,
              },
            },
            { type: 'text' },
          ],
        },
      ],
    });
  },
);
