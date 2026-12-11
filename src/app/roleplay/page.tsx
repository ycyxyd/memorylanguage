'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import ChatInterface from '@/components/ChatInterface'
import Navigation from '@/components/Navigation'
import { loadMemory, isSetupComplete, saveMemory, buildSystemPrompt } from '@/lib/memory'
import { UserMemory, RolePlayScenario } from '@/lib/types'
import { SCENARIOS, buildScenarioPrompt } from '@/lib/scenarios'

export default function RolePlayPage() {
  const router = useRouter()
  const [memory, setMemory] = useState<UserMemory | null>(null)
  const [activeScenario, setActiveScenario] = useState<RolePlayScenario | null>(null)
  const [scenarioMemory, setScenarioMemory] = useState<UserMemory | null>(null)

  useEffect(() => {
    const mem = loadMemory()
    if (!isSetupComplete(mem)) { router.replace('/'); return }
    setMemory(mem)
  }, [router])

  const handleMemoryUpdate = (updated: UserMemory) => {
    setScenarioMemory(updated)
  }

  const startScenario = (scenario: RolePlayScenario) => {
    if (!memory) return
    const fresh: UserMemory = { ...memory, conversationHistory: [] }
    setScenarioMemory(fresh)
    setActiveScenario(scenario)
  }

  const exitScenario = () => {
    setActiveScenario(null)
    setScenarioMemory(null)
  }

  if (!memory) return (
    <div className="min-h-screen flex items-center justify-center">
      <div style={{ fontSize: 40 }}>🎭</div>
    </div>
  )

  if (activeScenario && scenarioMemory) {
    const systemPrompt = buildSystemPrompt(
      scenarioMemory,
      buildScenarioPrompt(activeScenario, memory.targetLanguage)
    )
    return (
      <div className="flex flex-col max-w-2xl mx-auto" style={{ height: '100dvh', minHeight: '100vh' }}>
        <Navigation memory={memory} />
        {/* Scenario banner */}
        <div
          className="flex items-center justify-between px-4 py-3"
          style={{
            background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(79,70,229,0.3))',
            borderBottom: '1px solid rgba(124,58,237,0.2)',
          }}
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">{activeScenario.icon}</span>
            <div>
              <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                {activeScenario.title}
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>角色扮演进行中</div>
            </div>
          </div>
          <button
            onClick={exitScenario}
            className="text-xs px-3 py-1.5 rounded-lg btn-press"
            style={{
              background: 'rgba(255,255,255,0.08)',
              color: 'var(--text-secondary)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            退出场景
          </button>
        </div>
        <div className="flex-1 overflow-hidden" style={{ paddingBottom: 64 }}>
          <ChatInterface
            memory={scenarioMemory}
            onMemoryUpdate={handleMemoryUpdate}
            systemPromptOverride={systemPrompt}
            showAvatar={false}
            placeholder={`在"${activeScenario.setting}"中回应...`}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col max-w-2xl mx-auto" style={{ height: '100dvh', minHeight: '100vh' }}>
      <Navigation memory={memory} />
      <div className="flex-1 overflow-y-auto p-4" style={{ paddingBottom: 80 }}>
        <div className="mb-6 animate-fade-in-up">
          <h1 className="text-lg font-bold gradient-text">角色扮演场景</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            沉浸式练习真实生活对话
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {SCENARIOS.map((scenario, idx) => (
            <button
              key={scenario.id}
              onClick={() => startScenario(scenario)}
              className="text-left rounded-2xl p-4 transition-all btn-press glass glass-hover animate-fade-in-up"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                  style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.2)' }}
                >
                  {scenario.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                      {scenario.title}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {scenario.titleZh}
                    </span>
                  </div>
                  <p className="text-xs mt-1 opacity-60" style={{ color: 'var(--text-secondary)' }}>
                    {scenario.setting}
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {scenario.objectives.slice(0, 2).map((obj, i) => (
                      <span
                        key={i}
                        className="text-xs rounded-full px-2 py-0.5"
                        style={{
                          background: 'rgba(124,58,237,0.15)',
                          color: '#a78bfa',
                          border: '1px solid rgba(124,58,237,0.2)',
                        }}
                      >
                        {obj}
                      </span>
                    ))}
                  </div>
                </div>
                <svg
                  width="16" height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="rgba(167,139,250,0.5)"
                  strokeWidth={2}
                  className="flex-shrink-0 mt-1"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
