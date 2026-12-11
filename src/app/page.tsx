'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import SetupWizard from '@/components/SetupWizard'
import { loadMemory, isSetupComplete } from '@/lib/memory'
import { UserMemory } from '@/lib/types'

export default function Home() {
  const router = useRouter()
  const [memory, setMemory] = useState<UserMemory | null>(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const mem = loadMemory()
    if (isSetupComplete(mem)) {
      router.replace('/chat')
    } else {
      setMemory(mem)
      setChecking(false)
    }
  }, [router])

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-4xl animate-pulse">🌏</div>
      </div>
    )
  }

  return (
    <SetupWizard
      initialMemory={memory!}
      onComplete={() => router.push('/chat')}
    />
  )
}
