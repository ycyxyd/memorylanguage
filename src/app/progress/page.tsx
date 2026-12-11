'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navigation from '@/components/Navigation'
import Avatar from '@/components/Avatar'
import { loadMemory, isSetupComplete, saveMemory, DEFAULT_MEMORY } from '@/lib/memory'
import { UserMemory } from '@/lib/types'

const LEVEL_ORDER = ['beginner', 'elementary', 'intermediate', 'advanced'] as const
const LEVEL_LABELS: Record<string, string> = {
  beginner: '初学者', elementary: '初级', intermediate: '中级', advanced: '高级',
}

const LANG_FLAGS: Record<string, string> = {
  en: '🇺🇸', zh: '🇨🇳', ja: '🇯🇵', ko: '🇰🇷',
  fr: '🇫🇷', de: '🇩🇪', es: '🇪🇸', pt: '🇧🇷',
  it: '🇮🇹', ru: '🇷🇺', ar: '🇸🇦', hi: '🇮🇳',
}

function StatCard({ value, label, color }: { value: number | string; label: string; color: string }) {
  return (
    <div
      className="rounded-2xl p-4 text-center glass"
      style={{ borderColor: `${color}20` }}
    >
      <div className="text-2xl font-bold" style={{ color }}>
        {value}
      </div>
      <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>{label}</div>
    </div>
  )
}

export default function ProgressPage() {
  const router = useRouter()
  const [memory, setMemory] = useState<UserMemory | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    const mem = loadMemory()
    if (!isSetupComplete(mem)) { router.replace('/'); return }
    setMemory(mem)
  }, [router])

  const updateLevel = (level: UserMemory['level']) => {
    if (!memory) return
    const updated = { ...memory, level }
    setMemory(updated)
    saveMemory(updated)
  }

  const resetMemory = () => {
    saveMemory(DEFAULT_MEMORY)
    router.replace('/')
  }

  if (!memory) return (
    <div className="min-h-screen flex items-center justify-center">
      <div style={{ fontSize: 40 }}>📊</div>
    </div>
  )

  const joinDate = memory.conversationHistory.length > 0
    ? new Date(memory.conversationHistory[0].timestamp).toLocaleDateString('zh-CN')
    : '今天'

  return (
    <div className="flex flex-col max-w-2xl mx-auto" style={{ height: '100dvh', minHeight: '100vh' }}>
      <Navigation memory={memory} />
      <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ paddingBottom: 80 }}>

        {/* Profile header */}
        <div
          className="rounded-2xl p-5 flex items-center gap-4 animate-fade-in-up"
          style={{
            background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(79,70,229,0.1))',
            border: '1px solid rgba(124,58,237,0.2)',
          }}
        >
          <Avatar
            name={memory.companionName}
            gender={memory.companionGender || 'female'}
            emotion="happy"
            size={80}
          />
          <div>
            <div className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>
              {memory.userName}
            </div>
            <div className="text-xs mt-0.5 flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
              <span>{LANG_FLAGS[memory.nativeLanguage]}</span>
              <span className="opacity-40">→</span>
              <span>{LANG_FLAGS[memory.targetLanguage]}</span>
              <span className="opacity-40">·</span>
              <span>{LEVEL_LABELS[memory.level]}</span>
            </div>
            <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)', opacity: 0.5 }}>
              和 {memory.companionName} 从 {joinDate} 开始学习
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 animate-fade-in-up">
          <StatCard value={memory.totalMessages} label="消息数" color="#a78bfa" />
          <StatCard value={memory.vocabulary.length} label="词汇量" color="#34d399" />
          <StatCard value={memory.streakDays} label="连续天数" color="#f59e0b" />
        </div>

        {/* Level adjustment */}
        <div className="rounded-2xl p-4 glass animate-fade-in-up">
          <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
            调整学习水平
          </h3>
          <div className="flex gap-2 flex-wrap">
            {LEVEL_ORDER.map(level => (
              <button
                key={level}
                onClick={() => updateLevel(level)}
                className="rounded-full px-4 py-1.5 text-sm font-medium transition-all btn-press"
                style={{
                  background: memory.level === level
                    ? 'linear-gradient(135deg, #7c3aed, #4f46e5)'
                    : 'rgba(255,255,255,0.05)',
                  color: memory.level === level ? 'white' : 'var(--text-secondary)',
                  border: memory.level === level ? 'none' : '1px solid rgba(255,255,255,0.08)',
                  boxShadow: memory.level === level ? '0 0 12px rgba(124,58,237,0.3)' : 'none',
                }}
              >
                {LEVEL_LABELS[level]}
              </button>
            ))}
          </div>
        </div>

        {/* Vocabulary */}
        {memory.vocabulary.length > 0 && (
          <div className="rounded-2xl p-4 glass animate-fade-in-up">
            <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>
              词汇本 <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>({memory.vocabulary.length} 个词)</span>
            </h3>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {[...memory.vocabulary].reverse().map((vocab, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-1.5 text-sm"
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{vocab.word}</span>
                    <span style={{ color: 'var(--text-secondary)', opacity: 0.5 }}>·</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{vocab.translation}</span>
                  </div>
                  {vocab.reviewCount > 0 && (
                    <span
                      className="text-xs rounded-full px-2 py-0.5"
                      style={{ background: 'rgba(124,58,237,0.15)', color: '#a78bfa' }}
                    >
                      ×{vocab.reviewCount}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interests */}
        {memory.interests.length > 0 && (
          <div className="rounded-2xl p-4 glass animate-fade-in-up">
            <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-primary)' }}>兴趣标签</h3>
            <div className="flex flex-wrap gap-2">
              {memory.interests.map(interest => (
                <span
                  key={interest}
                  className="rounded-full px-3 py-1 text-sm"
                  style={{
                    background: 'rgba(124,58,237,0.15)',
                    color: '#c4b5fd',
                    border: '1px solid rgba(124,58,237,0.2)',
                  }}
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Danger zone */}
        <div
          className="rounded-2xl p-4 animate-fade-in-up"
          style={{
            background: 'rgba(239,68,68,0.05)',
            border: '1px solid rgba(239,68,68,0.15)',
          }}
        >
          <h3 className="text-sm font-semibold mb-1" style={{ color: '#f87171' }}>危险操作</h3>
          <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
            重置将清除所有记忆、词汇和对话历史
          </p>
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="text-sm rounded-xl px-4 py-2 btn-press"
              style={{
                background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.2)',
                color: '#f87171',
              }}
            >
              重置所有数据
            </button>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={resetMemory}
                className="text-sm rounded-xl px-4 py-2 btn-press text-white"
                style={{ background: '#dc2626', border: 'none', cursor: 'pointer' }}
              >
                确认重置
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="text-sm rounded-xl px-4 py-2 btn-press"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--text-secondary)',
                }}
              >
                取消
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
