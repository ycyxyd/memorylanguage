'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navigation from '@/components/Navigation'
import { loadMemory, isSetupComplete } from '@/lib/memory'
import { UserMemory } from '@/lib/types'

const LANGUAGES = [
  { code: 'zh', name: '中文', flag: '🇨🇳' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'fr', name: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'es', name: 'Español', flag: '🇪🇸' },
  { code: 'pt', name: 'Português', flag: '🇧🇷' },
  { code: 'it', name: 'Italiano', flag: '🇮🇹' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
]

type HistoryItem = { from: string; to: string; input: string; output: string }

export default function TranslatePage() {
  const router = useRouter()
  const [memory, setMemory] = useState<UserMemory | null>(null)
  const [fromLang, setFromLang] = useState('zh')
  const [toLang, setToLang] = useState('en')
  const [inputText, setInputText] = useState('')
  const [result, setResult] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [history, setHistory] = useState<HistoryItem[]>([])

  useEffect(() => {
    const mem = loadMemory()
    if (!isSetupComplete(mem)) { router.replace('/'); return }
    setMemory(mem)
    setFromLang(mem.nativeLanguage)
    setToLang(mem.targetLanguage)
  }, [router])

  const swapLanguages = () => {
    setFromLang(toLang)
    setToLang(fromLang)
    setInputText(extractTranslation(result) || inputText)
    setResult('')
  }

  const extractTranslation = (text: string) => {
    const m = text.match(/TRANSLATION:\s*([^\n]+)/)
    return m ? m[1].trim() : null
  }

  const translate = async () => {
    if (!inputText.trim() || isLoading) return
    setIsLoading(true)
    setResult('')
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText, fromLang, toLang }),
      })
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let fullText = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        fullText += decoder.decode(value, { stream: true })
        setResult(fullText)
      }
      setHistory(prev => [{ from: fromLang, to: toLang, input: inputText, output: fullText }, ...prev.slice(0, 9)])
    } catch {
      setResult('TRANSLATION: 翻译失败，请检查连接\nPRONUNCIATION: N/A\nNOTE: N/A')
    } finally {
      setIsLoading(false)
    }
  }

  const getLang = (code: string) => LANGUAGES.find(l => l.code === code) || LANGUAGES[0]

  const copyTranslation = () => {
    const t = extractTranslation(result)
    if (t) navigator.clipboard.writeText(t).catch(() => {})
  }

  const parseResult = (text: string) => {
    const translation = text.match(/TRANSLATION:\s*([^\n]+)/)?.[1]?.trim()
    const pronunciation = text.match(/PRONUNCIATION:\s*([^\n]+)/)?.[1]?.trim()
    const note = text.match(/NOTE:\s*([^\n]+)/)?.[1]?.trim()
    return { translation, pronunciation, note }
  }

  if (!memory) return (
    <div className="min-h-screen flex items-center justify-center">
      <div style={{ fontSize: 40 }}>⚡</div>
    </div>
  )

  const parsed = result ? parseResult(result) : null

  return (
    <div className="flex flex-col max-w-2xl mx-auto" style={{ height: '100dvh', minHeight: '100vh' }}>
      <Navigation memory={memory} />
      <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ paddingBottom: 80 }}>

        {/* Header */}
        <div className="animate-fade-in-up">
          <div className="flex items-center gap-2">
            <span
              className="text-xl"
              style={{ filter: 'drop-shadow(0 0 8px rgba(239,68,68,0.6))' }}
            >⚡</span>
            <h1 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>紧急翻译</h1>
          </div>
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            出行必备 · 即时翻译 + 发音指南
          </p>
        </div>

        {/* Language selector + input card */}
        <div
          className="rounded-2xl overflow-hidden animate-fade-in-up"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {/* Language row */}
          <div
            className="flex items-center"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="flex-1 p-3">
              <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)', opacity: 0.6 }}>从</div>
              <select
                value={fromLang}
                onChange={e => setFromLang(e.target.value)}
                className="text-sm font-semibold bg-transparent focus:outline-none w-full"
                style={{ color: 'var(--text-primary)' }}
              >
                {LANGUAGES.map(l => (
                  <option key={l.code} value={l.code} style={{ background: '#1a1a2e' }}>
                    {l.flag} {l.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={swapLanguages}
              className="w-9 h-9 rounded-full flex items-center justify-center text-base btn-press flex-shrink-0"
              style={{
                background: 'rgba(124,58,237,0.15)',
                border: '1px solid rgba(124,58,237,0.2)',
                color: '#a78bfa',
              }}
            >
              ⇄
            </button>

            <div className="flex-1 p-3 text-right">
              <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)', opacity: 0.6 }}>到</div>
              <select
                value={toLang}
                onChange={e => setToLang(e.target.value)}
                className="text-sm font-semibold bg-transparent focus:outline-none w-full text-right"
                style={{ color: 'var(--text-primary)' }}
              >
                {LANGUAGES.map(l => (
                  <option key={l.code} value={l.code} style={{ background: '#1a1a2e' }}>
                    {l.flag} {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Input area */}
          <div className="p-4">
            <textarea
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) translate() }}
              placeholder={`用 ${getLang(fromLang).name} 输入文字...`}
              rows={3}
              className="w-full bg-transparent text-sm resize-none focus:outline-none"
              style={{ color: 'var(--text-primary)', lineHeight: 1.6 }}
            />
            <div className="flex items-center justify-between mt-3">
              <span className="text-xs" style={{ color: 'var(--text-secondary)', opacity: 0.4 }}>
                {inputText.length} 字符
              </span>
              <button
                onClick={translate}
                disabled={isLoading || !inputText.trim()}
                className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium text-white btn-press transition-all"
                style={{
                  background: inputText.trim() && !isLoading
                    ? 'linear-gradient(135deg, #7c3aed, #4f46e5)'
                    : 'rgba(255,255,255,0.06)',
                  border: 'none',
                  cursor: inputText.trim() && !isLoading ? 'pointer' : 'not-allowed',
                  opacity: inputText.trim() && !isLoading ? 1 : 0.4,
                  boxShadow: inputText.trim() && !isLoading ? '0 0 16px rgba(124,58,237,0.3)' : 'none',
                }}
              >
                {isLoading ? (
                  <>
                    <span
                      className="w-3.5 h-3.5 border-2 rounded-full"
                      style={{
                        borderColor: 'rgba(255,255,255,0.3)',
                        borderTopColor: 'white',
                        animation: 'spin 0.8s linear infinite',
                      }}
                    />
                    翻译中...
                  </>
                ) : (
                  <>{getLang(toLang).flag} 翻译</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Result */}
        {parsed && parsed.translation && (
          <div
            className="rounded-2xl p-4 animate-fade-in-up"
            style={{
              background: 'rgba(124,58,237,0.08)',
              border: '1px solid rgba(124,58,237,0.2)',
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold" style={{ color: '#a78bfa' }}>
                {getLang(toLang).flag} {getLang(toLang).name}
              </span>
              <button
                onClick={copyTranslation}
                className="text-xs btn-press"
                style={{ color: '#a78bfa' }}
              >
                复制
              </button>
            </div>
            <div
              className="text-xl font-semibold leading-relaxed mb-3"
              style={{ color: 'var(--text-primary)' }}
            >
              {parsed.translation}
            </div>
            {parsed.pronunciation && parsed.pronunciation !== 'N/A' && (
              <div
                className="flex items-center gap-2 text-sm mb-2 px-3 py-2 rounded-xl"
                style={{
                  background: 'rgba(6,182,212,0.1)',
                  border: '1px solid rgba(6,182,212,0.2)',
                  color: '#22d3ee',
                }}
              >
                <span>🔊</span>
                <span>{parsed.pronunciation}</span>
              </div>
            )}
            {parsed.note && parsed.note !== 'N/A' && (
              <div
                className="text-xs px-3 py-2 rounded-xl"
                style={{
                  background: 'rgba(245,158,11,0.1)',
                  border: '1px solid rgba(245,158,11,0.15)',
                  color: '#fbbf24',
                }}
              >
                💡 {parsed.note}
              </div>
            )}
          </div>
        )}

        {/* Streaming result (while loading) */}
        {isLoading && result && !parsed?.translation && (
          <div
            className="rounded-2xl p-4"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
          >
            <p className="text-sm whitespace-pre-wrap" style={{ color: 'var(--text-primary)' }}>{result}</p>
          </div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)', opacity: 0.6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              最近翻译
            </h3>
            <div className="space-y-2">
              {history.map((item, i) => {
                const t = extractTranslation(item.output)
                return (
                  <button
                    key={i}
                    onClick={() => {
                      setInputText(item.input)
                      setFromLang(item.from)
                      setToLang(item.to)
                      setResult(item.output)
                    }}
                    className="w-full rounded-xl p-3 text-left btn-press glass glass-hover transition-all"
                  >
                    <div className="text-xs mb-1" style={{ color: 'var(--text-secondary)', opacity: 0.5 }}>
                      {getLang(item.from).flag} → {getLang(item.to).flag}
                    </div>
                    <div className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>{item.input}</div>
                    {t && <div className="text-sm font-medium truncate mt-0.5" style={{ color: 'var(--text-primary)' }}>{t}</div>}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
