'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserMemory } from '@/lib/types'
import AccountModal, { loadAccount, AccountInfo } from './AccountModal'

type Props = {
  memory: UserMemory
}

const LANG_FLAGS: Record<string, string> = {
  en: '🇺🇸', zh: '🇨🇳', ja: '🇯🇵', ko: '🇰🇷',
  fr: '🇫🇷', de: '🇩🇪', es: '🇪🇸', pt: '🇧🇷',
  it: '🇮🇹', ru: '🇷🇺', ar: '🇸🇦', hi: '🇮🇳',
}

const navItems = [
  { href: '/chat', icon: '💬', label: '聊天' },
  { href: '/roleplay', icon: '🎭', label: '角色扮演' },
  { href: '/translate', icon: '⚡', label: '翻译' },
  { href: '/progress', icon: '📊', label: '进度' },
]

export default function Navigation({ memory }: Props) {
  const pathname = usePathname()
  const [showAccount, setShowAccount] = useState(false)
  const [account, setAccount] = useState<AccountInfo | null>(null)

  useEffect(() => {
    setAccount(loadAccount())
  }, [])

  // Auto-sync memory to server when account is logged in
  useEffect(() => {
    if (!account) return
    const timer = setTimeout(() => {
      fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save', userId: account.userId, memory }),
      }).catch(() => {})
    }, 2000)
    return () => clearTimeout(timer)
  }, [account, memory])

  return (
    <>
      {/* Top bar */}
      <header
        className="flex items-center justify-between px-4 py-3"
        style={{
          background: 'rgba(6,4,15,0.8)',
          backdropFilter: 'blur(20px)',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
          >
            {memory.companionName[0]}
          </div>
          <div>
            <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {memory.companionName}
            </div>
            <div className="text-xs flex items-center gap-1" style={{ color: 'var(--text-secondary)' }}>
              <span>{LANG_FLAGS[memory.nativeLanguage]}</span>
              <span className="opacity-40">→</span>
              <span>{LANG_FLAGS[memory.targetLanguage]}</span>
              <span className="opacity-40 ml-1">· {memory.totalMessages}条</span>
            </div>
          </div>
        </div>

        {/* Right side: online indicator + account */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAccount(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full btn-press"
            style={{
              background: account ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.06)',
              border: account ? '1px solid rgba(124,58,237,0.3)' : '1px solid rgba(255,255,255,0.08)',
            }}
            title={account ? `已登录: ${account.username}` : '点击登录 / 创建账户'}
          >
            <span className="text-sm">{account ? '👤' : '🔓'}</span>
            <span className="text-xs" style={{ color: account ? '#c4b5fd' : 'var(--text-secondary)' }}>
              {account ? account.username : '账户'}
            </span>
          </button>
        </div>
      </header>

      {/* Bottom navigation */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50"
        style={{
          background: 'rgba(6,4,15,0.9)',
          backdropFilter: 'blur(20px)',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <div className="flex max-w-2xl mx-auto">
          {navItems.map(item => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex-1 flex flex-col items-center py-2.5 relative transition-all btn-press"
                style={{
                  color: active ? '#a78bfa' : 'var(--text-secondary)',
                  opacity: active ? 1 : 0.55,
                }}
              >
                <span className="text-xl" style={{ filter: active ? 'drop-shadow(0 0 6px rgba(167,139,250,0.6))' : 'none' }}>
                  {item.icon}
                </span>
                <span className="text-xs mt-0.5 font-medium">{item.label}</span>
                {active && (
                  <div
                    className="absolute bottom-0 w-6 h-0.5 rounded-full"
                    style={{ background: 'linear-gradient(90deg, #7c3aed, #4f46e5)' }}
                  />
                )}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Account modal */}
      {showAccount && (
        <AccountModal
          onClose={() => setShowAccount(false)}
          onAccountChange={setAccount}
          currentAccount={account}
        />
      )}
    </>
  )
}
