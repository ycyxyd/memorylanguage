'use client'

import { useState } from 'react'
import { UserMemory } from '@/lib/types'
import { loadMemory, saveMemory } from '@/lib/memory'

const ACCOUNT_KEY = 'companion_account'

export type AccountInfo = {
  userId: string
  username: string
}

export function loadAccount(): AccountInfo | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export function saveAccount(info: AccountInfo) {
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(info))
}

export function clearAccount() {
  localStorage.removeItem(ACCOUNT_KEY)
}

type Props = {
  onClose: () => void
  onAccountChange: (account: AccountInfo | null) => void
  currentAccount: AccountInfo | null
}

export default function AccountModal({ onClose, onAccountChange, currentAccount }: Props) {
  const [mode, setMode] = useState<'menu' | 'register' | 'login'>('menu')
  const [username, setUsername] = useState('')
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!username.trim() || !pin.trim()) { setError('请填写用户名和 PIN 码'); return }
    if (pin.length < 4) { setError('PIN 码至少 4 位'); return }
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: mode,
          username: username.trim(),
          pin,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || '操作失败'); setLoading(false); return }

      const account: AccountInfo = { userId: data.userId, username: data.username }
      saveAccount(account)

      // If logging in and server has saved memory, restore it
      if (mode === 'login' && data.memory) {
        saveMemory(data.memory)
      } else {
        // Push current local memory to server
        const localMemory = loadMemory()
        await fetch('/api/profile', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'save', userId: account.userId, memory: localMemory }),
        })
      }

      onAccountChange(account)
      onClose()
    } catch {
      setError('网络错误，请重试')
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    clearAccount()
    onAccountChange(null)
    onClose()
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px 14px',
    borderRadius: 12,
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: 'var(--text-primary)',
    fontSize: 14,
    outline: 'none',
    marginTop: 6,
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-sm rounded-2xl p-6 animate-fade-in-up"
        style={{
          background: 'rgba(13,10,30,0.95)',
          border: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(20px)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-base gradient-text">
            {mode === 'menu' ? '账户' : mode === 'register' ? '创建账户' : '登录'}
          </h2>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs"
            style={{ background: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)' }}
          >
            ✕
          </button>
        </div>

        {mode === 'menu' && (
          <div className="space-y-3">
            {currentAccount ? (
              <>
                <div
                  className="rounded-xl p-4 text-center"
                  style={{ background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)' }}
                >
                  <div className="text-2xl mb-1">👤</div>
                  <div className="font-semibold" style={{ color: 'var(--text-primary)' }}>{currentAccount.username}</div>
                  <div className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                    记忆已同步到本地文件 ✓
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="w-full py-2.5 rounded-xl text-sm btn-press"
                  style={{
                    background: 'rgba(239,68,68,0.1)',
                    border: '1px solid rgba(239,68,68,0.2)',
                    color: '#f87171',
                  }}
                >
                  退出登录
                </button>
              </>
            ) : (
              <>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  创建账户后，你的所有对话记忆会保存到本地文件，即使清除浏览器缓存也不会丢失。
                </p>
                <button
                  onClick={() => setMode('register')}
                  className="w-full py-3 rounded-xl text-sm font-medium text-white btn-press"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', border: 'none', boxShadow: '0 0 16px rgba(124,58,237,0.3)' }}
                >
                  创建账户
                </button>
                <button
                  onClick={() => setMode('login')}
                  className="w-full py-3 rounded-xl text-sm font-medium btn-press"
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  已有账户，登录
                </button>
              </>
            )}
          </div>
        )}

        {(mode === 'register' || mode === 'login') && (
          <div className="space-y-4">
            <div>
              <label className="text-xs" style={{ color: 'var(--text-secondary)' }}>用户名</label>
              <input
                type="text"
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="输入用户名"
                style={inputStyle}
                autoFocus
              />
            </div>
            <div>
              <label className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                PIN 码 <span className="opacity-50">（至少 4 位数字）</span>
              </label>
              <input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={e => setPin(e.target.value)}
                placeholder="设置 PIN 码"
                style={inputStyle}
                onKeyDown={e => e.key === 'Enter' && submit()}
              />
            </div>
            {error && (
              <div className="text-xs rounded-xl px-3 py-2" style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171' }}>
                {error}
              </div>
            )}
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => { setMode('menu'); setError('') }}
                className="flex-1 py-2.5 rounded-xl text-sm btn-press"
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--text-secondary)',
                }}
              >
                返回
              </button>
              <button
                onClick={submit}
                disabled={loading}
                className="flex-[2] py-2.5 rounded-xl text-sm font-medium text-white btn-press"
                style={{
                  background: 'linear-gradient(135deg, #7c3aed, #4f46e5)',
                  border: 'none',
                  opacity: loading ? 0.6 : 1,
                  boxShadow: '0 0 16px rgba(124,58,237,0.3)',
                }}
              >
                {loading ? '处理中...' : mode === 'register' ? '创建账户' : '登录'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
