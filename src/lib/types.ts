export type Language = {
  code: string
  name: string
  nativeName: string
  flag: string
}

export type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  emotion?: Emotion
}

export type Emotion = 'neutral' | 'happy' | 'excited' | 'sad' | 'thinking' | 'surprised' | 'talking'

export type CompanionGender = 'female' | 'male' | 'neutral'

export type VocabEntry = {
  word: string
  translation: string
  context: string
  learnedAt: number
  reviewCount: number
}

export type UserMemory = {
  userName: string
  nativeLanguage: string
  targetLanguage: string
  companionName: string
  companionGender: CompanionGender
  level: 'beginner' | 'elementary' | 'intermediate' | 'advanced'
  interests: string[]
  vocabulary: VocabEntry[]
  conversationHistory: Message[]
  totalMessages: number
  streakDays: number
  lastActiveDate: string
  notes: string
}

export type RolePlayScenario = {
  id: string
  title: string
  titleZh: string
  icon: string
  setting: string
  userRole: string
  aiRole: string
  objectives: string[]
}
