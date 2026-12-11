'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { UserMemory, Message, Emotion } from '@/lib/types'
import { addMessage, saveMemory, buildSystemPrompt, detectEmotion } from '@/lib/memory'
import Avatar from './Avatar'

type Props = {
  memory: UserMemory
  onMemoryUpdate: (memory: UserMemory) => void
  systemPromptOverride?: string
  placeholder?: string
  showAvatar?: boolean
}

export default function ChatInterface({ memory, onMemoryUpdate, systemPromptOverride, placeholder, showAvatar = true }: Props) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [streamingText, setStreamingText] = useState('')
  const [emotion, setEmotion] = useState<Emotion>('neutral')
  const [isTalking, setIsTalking] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const messages = memory.conversationHistory

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingText])

  // Update emotion from last AI message
  useEffect(() => {
    const lastAI = [...messages].reverse().find(m => m.role === 'assistant')
    if (lastAI) setEmotion(detectEmotion(lastAI.content))
  }, [messages])

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || isLoading) return

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: Date.now(),
    }

    let updatedMemory = addMessage(memory, userMsg)
    saveMemory(updatedMemory)
    onMemoryUpdate(updatedMemory)
    setInput('')
    setIsLoading(true)
    setStreamingText('')
    setEmotion('thinking')
    setIsTalking(false)

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = '42px'
    }

    const apiMessages = updatedMemory.conversationHistory.map(m => ({
      role: m.role,
      content: m.content,
    }))

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          systemPrompt: systemPromptOverride || buildSystemPrompt(memory),
        }),
      })

      if (!res.ok) throw new Error('API error')

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let fullText = ''

      setIsTalking(true)
      setEmotion('neutral')

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        fullText += chunk
        setStreamingText(fullText)

        // Update emotion progressively
        if (fullText.length > 40) {
          setEmotion(detectEmotion(fullText))
        }
      }

      setIsTalking(false)

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fullText,
        timestamp: Date.now(),
        emotion: detectEmotion(fullText),
      }

      updatedMemory = addMessage(updatedMemory, assistantMsg)
      saveMemory(updatedMemory)
      onMemoryUpdate(updatedMemory)
      setStreamingText('')
      setEmotion(detectEmotion(fullText))
    } catch {
      setIsTalking(false)
      setEmotion('sad')
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Connection failed. Make sure Ollama is running or check your API key.',
        timestamp: Date.now(),
      }
      updatedMemory = addMessage(updatedMemory, errorMsg)
      saveMemory(updatedMemory)
      onMemoryUpdate(updatedMemory)
      setStreamingText('')
    } finally {
      setIsLoading(false)
    }
  }, [memory, isLoading, onMemoryUpdate, systemPromptOverride])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  const formatTime = (ts: number) =>
    new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="flex flex-col h-full">
      {/* Avatar Section */}
      {showAvatar && (
        <div
          className="flex flex-col items-center py-5 relative overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, rgba(124,58,237,0.15) 0%, transparent 100%)',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          {/* Ambient glow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse 60% 80% at 50% 0%, rgba(124,58,237,0.12), transparent)',
            }}
          />
          <Avatar
            name={memory.companionName}
            gender={memory.companionGender || 'female'}
            emotion={emotion}
            isTalking={isTalking}
            size={140}
          />
          <div className="mt-3 text-center relative z-10">
            <div className="font-semibold text-white text-base">{memory.companionName}</div>
            <div className="flex items-center justify-center gap-1.5 mt-0.5">
              {isLoading ? (
                <span className="text-xs text-violet-300 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </span>
              ) : (
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {emotion === 'thinking' ? '思考中...' :
                   emotion === 'happy' ? '😊 开心' :
                   emotion === 'excited' ? '🎉 兴奋' :
                   emotion === 'sad' ? '😔 担心' :
                   emotion === 'surprised' ? '😮 惊讶' :
                   '● 在线'}
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && !streamingText && (
          <div className="text-center mt-8 animate-fade-in-up">
            <p style={{ color: 'var(--text-secondary)' }} className="text-sm">
              和 {memory.companionName} 开始对话吧！
            </p>
            <p style={{ color: 'var(--text-secondary)' }} className="text-xs mt-1 opacity-60">
              Ta 会记住你们的每一次对话 ✨
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex animate-message ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0 mt-1"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
              >
                {memory.companionName[0]}
              </div>
            )}
            <div className={`max-w-[78%] ${msg.role === 'user' ? 'order-1' : ''}`}>
              <div
                className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'rounded-tr-sm text-white'
                    : 'rounded-tl-sm'
                }`}
                style={
                  msg.role === 'user'
                    ? { background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }
                    : {
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        color: 'var(--text-primary)',
                      }
                }
              >
                {msg.content}
              </div>
              <div
                className={`text-xs mt-1 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}
                style={{ color: 'var(--text-secondary)', opacity: 0.5, fontSize: '10px' }}
              >
                {formatTime(msg.timestamp)}
              </div>
            </div>
          </div>
        ))}

        {/* Streaming message */}
        {streamingText && (
          <div className="flex justify-start animate-message">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0 mt-1"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
            >
              {memory.companionName[0]}
            </div>
            <div className="max-w-[78%]">
              <div
                className="rounded-2xl rounded-tl-sm px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'var(--text-primary)',
                }}
              >
                {streamingText}
                <span
                  className="inline-block w-1 h-3.5 ml-0.5 rounded-sm"
                  style={{ background: '#7c3aed', animation: 'pulseGlow 0.8s ease-in-out infinite' }}
                />
              </div>
            </div>
          </div>
        )}

        {/* Thinking dots */}
        {isLoading && !streamingText && (
          <div className="flex justify-start">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
            >
              {memory.companionName[0]}
            </div>
            <div
              className="rounded-2xl rounded-tl-sm px-4 py-3"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <div className="flex gap-1.5 items-center">
                {[0, 150, 300].map(delay => (
                  <div
                    key={delay}
                    className="w-2 h-2 rounded-full"
                    style={{
                      background: '#7c3aed',
                      animation: `bounceDot 1.2s ease-in-out infinite`,
                      animationDelay: `${delay}ms`,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div
        className="p-3 pb-4"
        style={{
          borderTop: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(0,0,0,0.3)',
          backdropFilter: 'blur(20px)',
        }}
      >
        <div className="flex gap-2 items-end">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || `给 ${memory.companionName} 发消息...`}
            rows={1}
            className="flex-1 resize-none text-sm focus:outline-none placeholder-opacity-40"
            style={{
              minHeight: '42px',
              maxHeight: '120px',
              padding: '10px 16px',
              borderRadius: '22px',
              background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'var(--text-primary)',
              lineHeight: '1.5',
            }}
            onInput={(e) => {
              const el = e.currentTarget
              el.style.height = 'auto'
              el.style.height = Math.min(el.scrollHeight, 120) + 'px'
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={isLoading || !input.trim()}
            className="btn-press flex-shrink-0 flex items-center justify-center transition-all"
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              background: input.trim() && !isLoading
                ? 'linear-gradient(135deg, #7c3aed, #4f46e5)'
                : 'rgba(255,255,255,0.08)',
              border: 'none',
              cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
              opacity: input.trim() && !isLoading ? 1 : 0.4,
              boxShadow: input.trim() && !isLoading ? '0 0 20px rgba(124,58,237,0.4)' : 'none',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5m0 0l-7 7m7-7l7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
