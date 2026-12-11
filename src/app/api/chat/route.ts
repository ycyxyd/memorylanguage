import { NextRequest } from 'next/server'

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen3.6:27b'
const USE_OLLAMA = !process.env.ANTHROPIC_API_KEY || process.env.AI_PROVIDER === 'ollama'

async function streamClaude(messages: object[], systemPrompt: string): Promise<ReadableStream> {
  const Anthropic = (await import('@anthropic-ai/sdk')).default
  const client = new Anthropic()

  const stream = await client.messages.stream({
    model: 'claude-opus-4-8',
    max_tokens: 1024,
    thinking: { type: 'adaptive' },
    system: systemPrompt,
    messages: messages as Parameters<typeof client.messages.stream>[0]['messages'],
  })

  const encoder = new TextEncoder()
  return new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
            controller.enqueue(encoder.encode(chunk.delta.text))
          }
        }
      } finally {
        controller.close()
      }
    },
  })
}

async function streamOllama(messages: object[], systemPrompt: string): Promise<ReadableStream> {
  const res = await fetch(`${OLLAMA_URL}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages: [{ role: 'system', content: systemPrompt }, ...messages],
      stream: true,
    }),
  })

  if (!res.ok) throw new Error(`Ollama error ${res.status}`)

  const reader = res.body!.getReader()
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()

  return new ReadableStream({
    async start(controller) {
      try {
        let buffer = ''
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() || ''
          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const data = line.slice(6).trim()
            if (data === '[DONE]') continue
            try {
              const json = JSON.parse(data)
              const text = json.choices?.[0]?.delta?.content
              if (text) controller.enqueue(encoder.encode(text))
            } catch { /* skip malformed chunks */ }
          }
        }
      } finally {
        controller.close()
      }
    },
  })
}

export async function POST(req: NextRequest) {
  const { messages, systemPrompt } = await req.json()

  try {
    const stream = USE_OLLAMA
      ? await streamOllama(messages, systemPrompt)
      : await streamClaude(messages, systemPrompt)

    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'AI service unavailable'
    return new Response(
      USE_OLLAMA
        ? `[Error: ${msg}. Make sure Ollama is running and ${OLLAMA_MODEL} is installed.]`
        : `[Error: ${msg}. Check your ANTHROPIC_API_KEY in .env.local]`,
      { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
    )
  }
}
