import { NextRequest } from 'next/server'

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434'
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen3.6:27b'
const USE_OLLAMA = !process.env.ANTHROPIC_API_KEY || process.env.AI_PROVIDER === 'ollama'

const langMap: Record<string, string> = {
  en: 'English', zh: 'Chinese (Mandarin)', ja: 'Japanese', ko: 'Korean',
  fr: 'French', de: 'German', es: 'Spanish', pt: 'Portuguese',
  it: 'Italian', ru: 'Russian', ar: 'Arabic', hi: 'Hindi',
}

function buildTranslateSystem(from: string, to: string) {
  return `You are an emergency interpreter. Translate from ${from} to ${to}.
Respond ONLY in this exact format:
TRANSLATION: [the translation]
PRONUNCIATION: [phonetic guide if target has non-Latin script, else N/A]
NOTE: [one key cultural note if critical, else N/A]`
}

export async function POST(req: NextRequest) {
  const { text, fromLang, toLang } = await req.json()
  const from = langMap[fromLang] || fromLang
  const to = langMap[toLang] || toLang
  const systemPrompt = buildTranslateSystem(from, to)
  const encoder = new TextEncoder()

  try {
    let stream: ReadableStream

    if (USE_OLLAMA) {
      const res = await fetch(`${OLLAMA_URL}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: text },
          ],
          stream: true,
        }),
      })
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      stream = new ReadableStream({
        async start(controller) {
          let buffer = ''
          try {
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
                  const chunk = json.choices?.[0]?.delta?.content
                  if (chunk) controller.enqueue(encoder.encode(chunk))
                } catch { /* skip */ }
              }
            }
          } finally {
            controller.close()
          }
        },
      })
    } else {
      const Anthropic = (await import('@anthropic-ai/sdk')).default
      const client = new Anthropic()
      const apiStream = await client.messages.stream({
        model: 'claude-opus-4-8',
        max_tokens: 512,
        system: systemPrompt,
        messages: [{ role: 'user', content: text }],
      })
      stream = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of apiStream) {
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

    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Translation failed'
    return new Response(`TRANSLATION: [Error: ${msg}]\nPRONUNCIATION: N/A\nNOTE: N/A`, {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }
}
