import { RolePlayScenario } from './types'

export const SCENARIOS: RolePlayScenario[] = [
  {
    id: 'restaurant',
    title: 'At a Restaurant',
    titleZh: '在餐厅',
    icon: '🍽️',
    setting: 'A local restaurant in a country where the target language is spoken',
    userRole: 'A tourist or new resident ordering food',
    aiRole: 'A friendly waiter/waitress',
    objectives: ['Order food and drinks', 'Ask about the menu', 'Handle dietary restrictions', 'Ask for the bill'],
  },
  {
    id: 'shopping',
    title: 'Shopping',
    titleZh: '购物',
    icon: '🛍️',
    setting: 'A local market or clothing store',
    userRole: 'A customer looking to buy something',
    aiRole: 'A helpful shop assistant',
    objectives: ['Ask for sizes/colors', 'Negotiate price', 'Ask about materials', 'Complete a purchase'],
  },
  {
    id: 'doctor',
    title: 'At the Doctor',
    titleZh: '看医生',
    icon: '🏥',
    setting: 'A local clinic or doctor\'s office',
    userRole: 'A patient describing symptoms',
    aiRole: 'A kind and patient doctor',
    objectives: ['Describe symptoms', 'Understand medical advice', 'Ask about medication', 'Make a follow-up appointment'],
  },
  {
    id: 'directions',
    title: 'Asking for Directions',
    titleZh: '问路',
    icon: '🗺️',
    setting: 'On the street in a city',
    userRole: 'A visitor who is lost',
    aiRole: 'A helpful local resident',
    objectives: ['Ask how to get somewhere', 'Understand directions', 'Ask about landmarks', 'Thank the person'],
  },
  {
    id: 'making-friends',
    title: 'Making Friends',
    titleZh: '交朋友',
    icon: '👋',
    setting: 'A café or community event',
    userRole: 'Someone new to the city looking to make friends',
    aiRole: 'A friendly local your age',
    objectives: ['Introduce yourself', 'Find common interests', 'Make plans to meet again', 'Exchange contact info'],
  },
  {
    id: 'job-interview',
    title: 'Job Interview',
    titleZh: '工作面试',
    icon: '💼',
    setting: 'A professional office setting',
    userRole: 'A job applicant',
    aiRole: 'A professional interviewer',
    objectives: ['Introduce your background', 'Answer common interview questions', 'Ask about the role', 'Close the interview professionally'],
  },
  {
    id: 'phone-call',
    title: 'Making a Phone Call',
    titleZh: '打电话',
    icon: '📞',
    setting: 'On the phone with a business or person',
    userRole: 'Caller making a reservation or inquiry',
    aiRole: 'The person receiving the call',
    objectives: ['Greet appropriately on the phone', 'State your purpose', 'Confirm details', 'End the call politely'],
  },
  {
    id: 'apartment',
    title: 'Renting an Apartment',
    titleZh: '租房子',
    icon: '🏠',
    setting: 'Meeting a landlord to view an apartment',
    userRole: 'A prospective tenant',
    aiRole: 'The landlord showing the apartment',
    objectives: ['Ask about rent and utilities', 'Ask about rules', 'Discuss the lease', 'Negotiate terms'],
  },
]

export function buildScenarioPrompt(scenario: RolePlayScenario, targetLanguage: string): string {
  const langMap: Record<string, string> = {
    en: 'English', zh: 'Chinese (Mandarin)', ja: 'Japanese', ko: 'Korean',
    fr: 'French', de: 'German', es: 'Spanish', pt: 'Portuguese',
    it: 'Italian', ru: 'Russian', ar: 'Arabic', hi: 'Hindi',
  }
  const lang = langMap[targetLanguage] || targetLanguage

  return `You are now playing: ${scenario.aiRole}
Setting: ${scenario.setting}
The user is playing: ${scenario.userRole}
Language: Conduct this scenario primarily in ${lang}

Learning objectives for this scenario:
${scenario.objectives.map((o, i) => `${i + 1}. ${o}`).join('\n')}

Start the scenario naturally — greet them in character. After the scenario naturally ends or if they get stuck, offer encouragement and a brief debrief of what they did well and one thing to improve.`
}
