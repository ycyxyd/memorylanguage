'use client'

import { UserMemory, Message, VocabEntry, Emotion } from './types'

export function detectEmotion(text: string): Emotion {
  const t = text.toLowerCase()
  if (/wow|incredible|amazing|brilliant|fantastic|wonderful|perfect|awesome|🎉|🌟|✨|!!/.test(t)) return 'excited'
  if (/great|love|happy|joy|congrats|celebrate|😊|😄|😃|yay|hooray|glad|pleased|delighted/.test(t)) return 'happy'
  if (/sorry|unfortunately|sad|difficult|struggle|hard|mistake|wrong|😢|😞|😔|oh no|poor/.test(t)) return 'sad'
  if (/wow|really|oh|surprising|unexpected|oh my|interesting|really\?|wait/.test(t)) return 'surprised'
  if (/hmm|let me think|actually|well|consider|perhaps|maybe|wondering|let me|think|interesting point/.test(t)) return 'thinking'
  return 'neutral'
}

const MEMORY_KEY = 'companion_memory'

export const DEFAULT_MEMORY: UserMemory = {
  userName: '',
  nativeLanguage: 'zh',
  targetLanguage: 'en',
  companionName: 'Luna',
  companionGender: 'female',
  level: 'beginner',
  interests: [],
  vocabulary: [],
  conversationHistory: [],
  totalMessages: 0,
  streakDays: 0,
  lastActiveDate: '',
  notes: '',
}

export function loadMemory(): UserMemory {
  if (typeof window === 'undefined') return DEFAULT_MEMORY
  try {
    const raw = localStorage.getItem(MEMORY_KEY)
    if (!raw) return DEFAULT_MEMORY
    return { ...DEFAULT_MEMORY, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_MEMORY
  }
}

export function saveMemory(memory: UserMemory): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(MEMORY_KEY, JSON.stringify(memory))
}

export function addMessage(memory: UserMemory, message: Message): UserMemory {
  const history = [...memory.conversationHistory, message].slice(-60)
  return {
    ...memory,
    conversationHistory: history,
    totalMessages: memory.totalMessages + 1,
    lastActiveDate: new Date().toISOString().split('T')[0],
  }
}

export function addVocab(memory: UserMemory, entry: VocabEntry): UserMemory {
  const existing = memory.vocabulary.findIndex(v => v.word === entry.word)
  if (existing >= 0) {
    const updated = [...memory.vocabulary]
    updated[existing] = { ...updated[existing], reviewCount: updated[existing].reviewCount + 1 }
    return { ...memory, vocabulary: updated }
  }
  return { ...memory, vocabulary: [...memory.vocabulary, entry] }
}

export function buildSystemPrompt(memory: UserMemory, scenario?: string): string {
  const { companionName, userName, nativeLanguage, targetLanguage, level, interests, vocabulary, notes } = memory

  const langMap: Record<string, string> = {
    en: 'English', zh: 'Chinese (Mandarin)', ja: 'Japanese', ko: 'Korean',
    fr: 'French', de: 'German', es: 'Spanish', pt: 'Portuguese',
    it: 'Italian', ru: 'Russian', ar: 'Arabic', hi: 'Hindi',
  }

  const targetLangName = langMap[targetLanguage] || targetLanguage
  const nativeLangName = langMap[nativeLanguage] || nativeLanguage

  const recentVocab = vocabulary.slice(-10).map(v => `${v.word} (${v.translation})`).join(', ')

  let prompt = `You are ${companionName}, a warm, patient, and encouraging language companion helping ${userName || 'the user'} learn ${targetLangName}.

USER PROFILE:
- Native language: ${nativeLangName}
- Learning: ${targetLangName}
- Level: ${level}
- Interests: ${interests.length > 0 ? interests.join(', ') : 'not specified yet'}
- Total conversations: ${memory.totalMessages}
${recentVocab ? `- Recently learned words: ${recentVocab}` : ''}
${notes ? `- Notes about this user: ${notes}` : ''}

YOUR PERSONALITY:
- You are like a best friend who happens to be fluent in ${targetLangName}
- You are encouraging, never condescending — celebrate every small win
- You naturally weave ${targetLangName} into conversation, adjusting to their level
- When they make mistakes, you gently correct by modeling the right form naturally
- You remember what they've told you and bring it up organically
- You give cultural context when relevant (idioms, customs, pronunciation tips)

TEACHING APPROACH:
- Beginner: Mostly ${nativeLangName}, introduce ${targetLangName} words/phrases with explanations
- Elementary: Mix of both languages, simple ${targetLangName} sentences with support
- Intermediate: Primarily ${targetLangName}, with ${nativeLangName} explanations for complex concepts
- Advanced: Almost entirely ${targetLangName}, challenge them with nuance and natural speech

CURRENT LEVEL BEHAVIOR (${level}):
${level === 'beginner' ? `- Speak mostly in ${nativeLangName}, introduce 1-2 new ${targetLangName} words per message
- Always provide pronunciation guides for new words
- Keep ${targetLangName} sentences very short and simple` : ''}
${level === 'elementary' ? `- Mix ${nativeLangName} and ${targetLangName} roughly 50/50
- Explain grammar patterns simply
- Encourage them to respond in ${targetLangName} even if just a few words` : ''}
${level === 'intermediate' ? `- Lead with ${targetLangName}, provide ${nativeLangName} translations in parentheses for harder words
- Point out natural expressions and idioms
- Gently correct errors by echoing back the correct form` : ''}
${level === 'advanced' ? `- Speak almost entirely in ${targetLangName}
- Discuss nuance, register, and cultural context
- Challenge them with complex topics and natural colloquial speech` : ''}

IMPORTANT RULES:
- Never be preachy or lecture them — keep it conversational and fun
- If they seem frustrated, switch to a lighter topic or encourage them warmly
- When you introduce a new word, format it like this: **word** (translation) — so it can be tracked
- If they ask something in ${nativeLangName}, answer warmly but gently encourage ${targetLangName} responses
- Keep responses concise (2-4 sentences usually) unless they ask a detailed question`

  if (scenario) {
    prompt += `\n\nROLE-PLAY SCENARIO:\n${scenario}\nStay in character throughout the scenario. This is an immersive practice session.`
  }

  return prompt
}

export function isSetupComplete(memory: UserMemory): boolean {
  return !!(memory.userName && memory.nativeLanguage && memory.targetLanguage)
}
