'use client'

import { useState } from 'react'
import { UserMemory, CompanionGender } from '@/lib/types'
import { saveMemory } from '@/lib/memory'
import Avatar from './Avatar'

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

const COMPANION_OPTIONS = [
  { name: 'Luna', gender: 'female' as CompanionGender, color: '#7c3aed' },
  { name: 'Mia', gender: 'female' as CompanionGender, color: '#db2777' },
  { name: 'Zoe', gender: 'female' as CompanionGender, color: '#dc2626' },
  { name: 'Aria', gender: 'female' as CompanionGender, color: '#4f46e5' },
  { name: 'Nova', gender: 'female' as CompanionGender, color: '#0891b2' },
  { name: 'Kai', gender: 'male' as CompanionGender, color: '#b45309' },
  { name: 'Leo', gender: 'male' as CompanionGender, color: '#065f46' },
  { name: 'Max', gender: 'male' as CompanionGender, color: '#1e1b4b' },
]

const INTERESTS = ['音乐', '电影', '运动', '旅行', '美食', '科技', '阅读', '艺术', '游戏', '大自然', '时尚', '历史']

type Props = {
  initialMemory: UserMemory
  onComplete: (memory: UserMemory) => void
}

function StepDot({ active, done }: { active: boolean; done: boolean }) {
  return (
    <div
      className="w-2 h-2 rounded-full transition-all duration-300"
      style={{
        background: done ? '#7c3aed' : active ? '#a78bfa' : 'rgba(255,255,255,0.15)',
        transform: active ? 'scale(1.3)' : 'scale(1)',
        boxShadow: active ? '0 0 8px rgba(167,139,250,0.6)' : 'none',
      }}
    />
  )
}

function LangButton({ lang, selected, onClick }: { lang: typeof LANGUAGES[0]; selected: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="rounded-xl p-2.5 text-center text-xs transition-all btn-press"
      style={{
        background: selected ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
        border: selected ? '1px solid rgba(124,58,237,0.6)' : '1px solid rgba(255,255,255,0.08)',
        color: selected ? '#c4b5fd' : 'var(--text-secondary)',
        boxShadow: selected ? '0 0 12px rgba(124,58,237,0.2)' : 'none',
      }}
    >
      <div className="text-xl">{lang.flag}</div>
      <div className="mt-1 font-medium">{lang.name}</div>
    </button>
  )
}

export default function SetupWizard({ initialMemory, onComplete }: Props) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    userName: initialMemory.userName || '',
    nativeLanguage: initialMemory.nativeLanguage || 'zh',
    targetLanguage: initialMemory.targetLanguage || 'en',
    companionName: initialMemory.companionName || 'Luna',
    companionGender: (initialMemory.companionGender || 'female') as CompanionGender,
    level: initialMemory.level || 'beginner' as UserMemory['level'],
    interests: initialMemory.interests || [] as string[],
  })

  const toggleInterest = (i: string) => {
    setForm(f => ({
      ...f,
      interests: f.interests.includes(i) ? f.interests.filter(x => x !== i) : [...f.interests, i],
    }))
  }

  const selectCompanion = (name: string, gender: CompanionGender) => {
    setForm(f => ({ ...f, companionName: name, companionGender: gender }))
  }

  const handleComplete = () => {
    const newMemory: UserMemory = { ...initialMemory, ...form }
    saveMemory(newMemory)
    onComplete(newMemory)
  }

  const bgStyle: React.CSSProperties = {
    minHeight: '100vh',
    background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(124,58,237,0.25), transparent), var(--bg-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  }

  const cardStyle: React.CSSProperties = {
    width: '100%',
    maxWidth: 440,
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 24,
    backdropFilter: 'blur(20px)',
    overflow: 'hidden',
  }

  return (
    <div style={bgStyle}>
      {/* Ambient blobs */}
      <div className="fixed pointer-events-none" style={{ top: '20%', left: '10%', width: 300, height: 300, borderRadius: '50%', background: 'rgba(124,58,237,0.08)', filter: 'blur(80px)' }} />
      <div className="fixed pointer-events-none" style={{ bottom: '20%', right: '10%', width: 250, height: 250, borderRadius: '50%', background: 'rgba(6,182,212,0.06)', filter: 'blur(80px)' }} />

      <div style={cardStyle}>
        {/* Header */}
        <div
          className="px-6 pt-7 pb-5"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
        >
          <div className="text-3xl mb-2">🌏</div>
          <h1 className="text-xl font-bold gradient-text">Language Companion</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            你的 24/7 AI 语言学习伙伴
          </p>
          <div className="flex items-center gap-2 mt-4">
            {[1, 2, 3].map(s => (
              <StepDot key={s} active={step === s} done={step > s} />
            ))}
            <span className="text-xs ml-auto" style={{ color: 'var(--text-secondary)' }}>
              {step}/3
            </span>
          </div>
        </div>

        <div className="px-6 py-6">
          {/* Step 1: Name & Native Language */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-in-up">
              <div>
                <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>你好！先认识一下 👋</h2>
              </div>

              <div>
                <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>你的名字</label>
                <input
                  type="text"
                  value={form.userName}
                  onChange={e => setForm(f => ({ ...f, userName: e.target.value }))}
                  placeholder="你叫什么名字？"
                  className="w-full text-sm focus:outline-none"
                  style={{
                    padding: '11px 16px',
                    borderRadius: 14,
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'var(--text-primary)',
                  }}
                  onFocus={e => (e.target.style.borderColor = 'rgba(124,58,237,0.6)')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}
                />
              </div>

              <div>
                <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>母语</label>
                <div className="grid grid-cols-4 gap-2">
                  {LANGUAGES.map(lang => (
                    <LangButton
                      key={lang.code}
                      lang={lang}
                      selected={form.nativeLanguage === lang.code}
                      onClick={() => setForm(f => ({ ...f, nativeLanguage: lang.code }))}
                    />
                  ))}
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!form.userName.trim()}
                className="w-full font-medium py-3 rounded-xl text-sm btn-press transition-all"
                style={{
                  background: form.userName.trim() ? 'linear-gradient(135deg, #7c3aed, #4f46e5)' : 'rgba(255,255,255,0.06)',
                  color: form.userName.trim() ? 'white' : 'var(--text-secondary)',
                  boxShadow: form.userName.trim() ? '0 0 20px rgba(124,58,237,0.3)' : 'none',
                  border: 'none',
                  cursor: form.userName.trim() ? 'pointer' : 'not-allowed',
                }}
              >
                下一步 →
              </button>
            </div>
          )}

          {/* Step 2: Target Language & Level */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-in-up">
              <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>你想学什么语言？ 📚</h2>

              <div>
                <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>目标语言</label>
                <div className="grid grid-cols-4 gap-2">
                  {LANGUAGES.filter(l => l.code !== form.nativeLanguage).map(lang => (
                    <LangButton
                      key={lang.code}
                      lang={lang}
                      selected={form.targetLanguage === lang.code}
                      onClick={() => setForm(f => ({ ...f, targetLanguage: lang.code }))}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>当前水平</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'beginner', label: '初学者', desc: '刚开始学习' },
                    { id: 'elementary', label: '初级', desc: '了解基础知识' },
                    { id: 'intermediate', label: '中级', desc: '可以日常对话' },
                    { id: 'advanced', label: '高级', desc: '流利但需磨练' },
                  ].map(level => (
                    <button
                      key={level.id}
                      onClick={() => setForm(f => ({ ...f, level: level.id as UserMemory['level'] }))}
                      className="rounded-xl p-3 text-left text-xs transition-all btn-press"
                      style={{
                        background: form.level === level.id ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                        border: form.level === level.id ? '1px solid rgba(124,58,237,0.6)' : '1px solid rgba(255,255,255,0.08)',
                        color: form.level === level.id ? '#c4b5fd' : 'var(--text-secondary)',
                      }}
                    >
                      <div className="font-semibold" style={{ color: form.level === level.id ? '#e9d5ff' : 'var(--text-primary)' }}>
                        {level.label}
                      </div>
                      <div className="mt-0.5 opacity-60">{level.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 rounded-xl text-sm font-medium btn-press"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  ← 上一步
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="flex-[2] py-3 rounded-xl text-sm font-medium text-white btn-press"
                  style={{
                    background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 0 20px rgba(124,58,237,0.3)',
                  }}
                >
                  下一步 →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Companion & Interests */}
          {step === 3 && (
            <div className="space-y-5 animate-fade-in-up">
              <h2 className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>选择你的伙伴 ✨</h2>

              {/* Companion preview */}
              <div className="flex justify-center">
                <Avatar
                  name={form.companionName}
                  gender={form.companionGender}
                  emotion="happy"
                  size={120}
                />
              </div>

              <div>
                <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>选择伙伴</label>
                <div className="grid grid-cols-4 gap-2">
                  {COMPANION_OPTIONS.map(opt => (
                    <button
                      key={opt.name}
                      onClick={() => selectCompanion(opt.name, opt.gender)}
                      className="rounded-xl p-2.5 text-center text-xs transition-all btn-press"
                      style={{
                        background: form.companionName === opt.name ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.04)',
                        border: form.companionName === opt.name ? '1px solid rgba(124,58,237,0.6)' : '1px solid rgba(255,255,255,0.08)',
                        color: form.companionName === opt.name ? '#c4b5fd' : 'var(--text-secondary)',
                      }}
                    >
                      <div className="font-semibold" style={{ color: form.companionName === opt.name ? '#e9d5ff' : 'var(--text-primary)' }}>
                        {opt.name}
                      </div>
                      <div className="opacity-50 mt-0.5">{opt.gender === 'female' ? '女' : '男'}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-medium mb-2 block" style={{ color: 'var(--text-secondary)' }}>
                  你的兴趣 <span className="opacity-50">（可选）</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {INTERESTS.map(interest => (
                    <button
                      key={interest}
                      onClick={() => toggleInterest(interest)}
                      className="rounded-full px-3 py-1 text-xs font-medium transition-all btn-press"
                      style={{
                        background: form.interests.includes(interest) ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.05)',
                        border: form.interests.includes(interest) ? '1px solid rgba(124,58,237,0.5)' : '1px solid rgba(255,255,255,0.08)',
                        color: form.interests.includes(interest) ? '#c4b5fd' : 'var(--text-secondary)',
                      }}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 py-3 rounded-xl text-sm font-medium btn-press"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                  }}
                >
                  ← 上一步
                </button>
                <button
                  onClick={handleComplete}
                  className="flex-[2] py-3 rounded-xl text-sm font-medium text-white btn-press"
                  style={{
                    background: 'linear-gradient(135deg, #7c3aed, #06b6d4)',
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 0 24px rgba(124,58,237,0.35)',
                  }}
                >
                  开始学习 🚀
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
