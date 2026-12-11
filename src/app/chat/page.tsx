'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import ChatInterface from '@/components/ChatInterface'
import Navigation from '@/components/Navigation'
import { loadMemory, isSetupComplete, saveMemory } from '@/lib/memory'
import { UserMemory } from '@/lib/types'

export default function ChatPage() {
  const router = useRouter()
  const [memory, setMemory] = useState<UserMemory | null>(null)

  useEffect(() => {
    const mem = loadMemory()
    if (!isSetupComplete(mem)) {
      router.replace('/')
      return
    }
    setMemory(mem)
  }, [router])

  const handleMemoryUpdate = (updated: UserMemory) => {
    setMemory(updated)
    saveMemory(updated)
  }

  if (!memory) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div style={{ fontSize: 40, animation: 'pulseGlow 1.5s ease-in-out infinite' }}>💬</div>
      </div>
    )
  }

  return (
    <div
      className="flex flex-col max-w-2xl mx-auto"
      style={{ height: '100dvh', minHeight: '100vh' }}
    >
      <Navigation memory={memory} />
      {/* Space for bottom nav */}
      <div className="flex-1 overflow-hidden" style={{ paddingBottom: 64 }}>
        <ChatInterface
          memory={memory}
          onMemoryUpdate={handleMemoryUpdate}
          showAvatar={true}
        />
      </div>
    </div>
  )
}
