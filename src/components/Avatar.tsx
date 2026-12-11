'use client'

import { useEffect, useRef } from 'react'
import { Emotion, CompanionGender } from '@/lib/types'

type Props = {
  name: string
  gender: CompanionGender
  emotion: Emotion
  isTalking?: boolean
  size?: number
}

const SKIN = '#FDDBB4'
const SKIN_SHADOW = '#F5C898'
const EYE_WHITE = '#FFFFFF'
const PUPIL = '#1a0a2e'
const IRIS_FEMALE = '#6366f1'
const IRIS_MALE = '#0ea5e9'
const IRIS_NEUTRAL = '#8b5cf6'

const HAIR_COLORS: Record<string, string> = {
  Luna: '#4a2c6e', Mia: '#8B4513', Zoe: '#FF6B6B', Aria: '#2d1b69',
  Nova: '#1a3a4a', Kai: '#2c1810', Leo: '#8B4513', Max: '#1a1a2e',
}

function getIrisColor(gender: CompanionGender) {
  if (gender === 'female') return IRIS_FEMALE
  if (gender === 'male') return IRIS_MALE
  return IRIS_NEUTRAL
}

function getHairColor(name: string, gender: CompanionGender) {
  if (HAIR_COLORS[name]) return HAIR_COLORS[name]
  return gender === 'female' ? '#4a2c6e' : '#1a1a2e'
}

// Eye shape per emotion
function EyePair({ emotion, irisColor, talking }: { emotion: Emotion; irisColor: string; talking: boolean }) {
  const blinking = emotion !== 'excited' && emotion !== 'surprised'

  if (emotion === 'happy' || (emotion === 'excited' && !talking)) {
    // Squinting happy eyes (upward arcs)
    return (
      <g className="eyes">
        {/* Left eye */}
        <g transform="translate(72, 95)">
          <ellipse cx="0" cy="0" rx="12" ry="4" fill={EYE_WHITE} />
          <path d="M -12 0 Q 0 -10 12 0" fill="none" stroke="#2d1b69" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="0" cy="0" rx="5" ry="3" fill={irisColor} />
        </g>
        {/* Right eye */}
        <g transform="translate(128, 95)">
          <ellipse cx="0" cy="0" rx="12" ry="4" fill={EYE_WHITE} />
          <path d="M -12 0 Q 0 -10 12 0" fill="none" stroke="#2d1b69" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="0" cy="0" rx="5" ry="3" fill={irisColor} />
        </g>
      </g>
    )
  }

  if (emotion === 'sad') {
    return (
      <g className="eyes">
        <g transform="translate(72, 97)">
          <ellipse cx="0" cy="0" rx="12" ry="10" fill={EYE_WHITE} />
          <circle cx="0" cy="2" r="7" fill={irisColor} />
          <circle cx="0" cy="2" r="3.5" fill={PUPIL} />
          <circle cx="-2" cy="0" r="1.5" fill="white" opacity="0.8" />
          <path d="M -12 -3 Q -4 -8 4 -3" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round" />
        </g>
        <g transform="translate(128, 97)">
          <ellipse cx="0" cy="0" rx="12" ry="10" fill={EYE_WHITE} />
          <circle cx="0" cy="2" r="7" fill={irisColor} />
          <circle cx="0" cy="2" r="3.5" fill={PUPIL} />
          <circle cx="-2" cy="0" r="1.5" fill="white" opacity="0.8" />
          <path d="M -12 -3 Q 4 -8 12 -3" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>
    )
  }

  if (emotion === 'excited' || emotion === 'surprised') {
    return (
      <g className="eyes">
        <g transform="translate(72, 94)">
          <circle cx="0" cy="0" r="14" fill={EYE_WHITE} />
          <circle cx="0" cy="0" r="9" fill={irisColor} />
          <circle cx="0" cy="0" r="4.5" fill={PUPIL} />
          <circle cx="-3" cy="-3" r="2.5" fill="white" opacity="0.9" />
        </g>
        <g transform="translate(128, 94)">
          <circle cx="0" cy="0" r="14" fill={EYE_WHITE} />
          <circle cx="0" cy="0" r="9" fill={irisColor} />
          <circle cx="0" cy="0" r="4.5" fill={PUPIL} />
          <circle cx="-3" cy="-3" r="2.5" fill="white" opacity="0.9" />
        </g>
      </g>
    )
  }

  if (emotion === 'thinking') {
    return (
      <g className="eyes">
        <g transform="translate(72, 96)">
          <ellipse cx="0" cy="0" rx="12" ry="10" fill={EYE_WHITE} />
          <circle cx="2" cy="0" r="7" fill={irisColor} />
          <circle cx="2" cy="0" r="3.5" fill={PUPIL} />
          <circle cx="0" cy="-2" r="1.5" fill="white" opacity="0.8" />
        </g>
        <g transform="translate(128, 97)">
          <ellipse cx="0" cy="0" rx="11" ry="8" fill={EYE_WHITE} />
          <circle cx="0" cy="0" r="6" fill={irisColor} />
          <circle cx="0" cy="0" r="3" fill={PUPIL} />
          <circle cx="-2" cy="-1" r="1" fill="white" opacity="0.8" />
        </g>
      </g>
    )
  }

  // Neutral / talking
  const openHeight = talking ? 11 : 10
  return (
    <g className="eyes">
      <g transform="translate(72, 96)">
        <ellipse cx="0" cy="0" rx="12" ry={openHeight} fill={EYE_WHITE} />
        <circle cx="0" cy="0" r="7" fill={irisColor} />
        <circle cx="0" cy="0" r="3.5" fill={PUPIL} />
        <circle cx="-2" cy="-2" r="1.8" fill="white" opacity="0.8" />
        {blinking && <ellipse cx="0" cy="-9" rx="12" ry="3" fill={SKIN} style={{ transformOrigin: 'center', animation: 'blink 4s infinite' }} />}
      </g>
      <g transform="translate(128, 96)">
        <ellipse cx="0" cy="0" rx="12" ry={openHeight} fill={EYE_WHITE} />
        <circle cx="0" cy="0" r="7" fill={irisColor} />
        <circle cx="0" cy="0" r="3.5" fill={PUPIL} />
        <circle cx="-2" cy="-2" r="1.8" fill="white" opacity="0.8" />
        {blinking && <ellipse cx="0" cy="-9" rx="12" ry="3" fill={SKIN} style={{ transformOrigin: 'center', animation: 'blink 4s infinite 0.05s' }} />}
      </g>
    </g>
  )
}

// Eyebrows per emotion
function Eyebrows({ emotion }: { emotion: Emotion }) {
  if (emotion === 'sad') {
    return (
      <g>
        <path d="M 58 78 Q 72 73 84 76" fill="none" stroke="#3d2b1f" strokeWidth="3" strokeLinecap="round" />
        <path d="M 116 76 Q 128 73 142 78" fill="none" stroke="#3d2b1f" strokeWidth="3" strokeLinecap="round" />
      </g>
    )
  }
  if (emotion === 'excited' || emotion === 'surprised') {
    return (
      <g>
        <path d="M 58 72 Q 72 65 84 70" fill="none" stroke="#3d2b1f" strokeWidth="3" strokeLinecap="round" />
        <path d="M 116 70 Q 128 65 142 72" fill="none" stroke="#3d2b1f" strokeWidth="3" strokeLinecap="round" />
      </g>
    )
  }
  if (emotion === 'thinking') {
    return (
      <g>
        <path d="M 58 74 Q 72 71 84 74" fill="none" stroke="#3d2b1f" strokeWidth="3" strokeLinecap="round" />
        <path d="M 116 70 Q 128 64 142 68" fill="none" stroke="#3d2b1f" strokeWidth="3.5" strokeLinecap="round" />
      </g>
    )
  }
  // neutral / happy
  return (
    <g>
      <path d="M 58 76 Q 72 72 84 75" fill="none" stroke="#3d2b1f" strokeWidth="3" strokeLinecap="round" />
      <path d="M 116 75 Q 128 72 142 76" fill="none" stroke="#3d2b1f" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

// Mouth per emotion + talking animation
function Mouth({ emotion, talking }: { emotion: Emotion; talking: boolean }) {
  if (emotion === 'excited') {
    return (
      <g>
        <path d="M 70 130 Q 100 158 130 130" fill="#e53e3e" />
        <path d="M 70 130 Q 100 158 130 130" fill="none" stroke="#2d1b69" strokeWidth="2" />
        <ellipse cx="100" cy="143" rx="18" ry="10" fill="white" opacity="0.9" />
      </g>
    )
  }
  if (emotion === 'happy') {
    return (
      <g>
        <path d="M 72 128 Q 100 150 128 128" fill="#e97b8c" />
        <path d="M 72 128 Q 100 150 128 128" fill="none" stroke="#2d1b69" strokeWidth="2" />
        <ellipse cx="100" cy="138" rx="14" ry="7" fill="white" opacity="0.85" />
      </g>
    )
  }
  if (emotion === 'sad') {
    return (
      <path d="M 75 138 Q 100 124 125 138" fill="none" stroke="#555" strokeWidth="3" strokeLinecap="round" />
    )
  }
  if (emotion === 'surprised') {
    return (
      <g>
        <ellipse cx="100" cy="136" rx="12" ry="14" fill="#e97b8c" />
        <ellipse cx="100" cy="136" rx="12" ry="14" fill="none" stroke="#2d1b69" strokeWidth="1.5" />
      </g>
    )
  }
  if (emotion === 'thinking') {
    return (
      <path d="M 82 133 Q 103 130 118 136" fill="none" stroke="#555" strokeWidth="3" strokeLinecap="round" />
    )
  }
  // neutral / talking
  if (talking) {
    return (
      <g style={{ animation: 'talk 0.3s ease-in-out infinite alternate' }}>
        <path d="M 76 130 Q 100 148 124 130" fill="#e97b8c" />
        <path d="M 76 130 Q 100 148 124 130" fill="none" stroke="#2d1b69" strokeWidth="2" />
        <ellipse cx="100" cy="138" rx="11" ry="6" fill="white" opacity="0.85" />
      </g>
    )
  }
  return (
    <path d="M 76 130 Q 100 142 124 130" fill="none" stroke="#555" strokeWidth="3" strokeLinecap="round" />
  )
}

// Hair based on gender
function Hair({ gender, hairColor, name }: { gender: CompanionGender; hairColor: string; name: string }) {
  if (gender === 'female') {
    return (
      <g>
        {/* Top hair */}
        <path d="M 40 95 Q 45 45 100 38 Q 155 45 160 95 Q 145 55 100 52 Q 55 55 40 95 Z" fill={hairColor} />
        {/* Side hair left - long flowing */}
        <path d="M 42 92 Q 28 120 32 160 Q 36 185 45 200 Q 38 175 38 140 Q 38 115 52 100 Z" fill={hairColor} />
        {/* Side hair right */}
        <path d="M 158 92 Q 172 120 168 160 Q 164 185 155 200 Q 162 175 162 140 Q 162 115 148 100 Z" fill={hairColor} />
        {/* Hair highlight */}
        <path d="M 70 42 Q 100 38 115 44" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="4" strokeLinecap="round" />
      </g>
    )
  }
  if (gender === 'male') {
    return (
      <g>
        <path d="M 42 90 Q 46 44 100 38 Q 154 44 158 90 Q 150 52 100 50 Q 50 52 42 90 Z" fill={hairColor} />
        {/* Short side bits */}
        <path d="M 43 88 Q 36 105 40 120 Q 44 108 52 100 Z" fill={hairColor} />
        <path d="M 157 88 Q 164 105 160 120 Q 156 108 148 100 Z" fill={hairColor} />
        <path d="M 68 40 Q 100 36 118 42" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3" strokeLinecap="round" />
      </g>
    )
  }
  // neutral - medium length
  return (
    <g>
      <path d="M 41 92 Q 46 44 100 38 Q 154 44 159 92 Q 148 54 100 52 Q 52 54 41 92 Z" fill={hairColor} />
      <path d="M 42 90 Q 30 115 35 150 Q 40 130 50 110 Z" fill={hairColor} />
      <path d="M 158 90 Q 170 115 165 150 Q 160 130 150 110 Z" fill={hairColor} />
      <path d="M 70 40 Q 100 37 115 43" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

export default function Avatar({ name, gender, emotion, isTalking = false, size = 180 }: Props) {
  const irisColor = getIrisColor(gender)
  const hairColor = getHairColor(name, gender)
  const displayEmotion = isTalking && emotion === 'neutral' ? 'talking' : emotion

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* Outer glow ring */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: `conic-gradient(from 0deg, #7c3aed, #4f46e5, #06b6d4, #8b5cf6, #7c3aed)`,
          animation: 'spin 6s linear infinite',
          padding: 3,
          borderRadius: '50%',
        }}
      />
      {/* Inner background */}
      <div
        className="absolute inset-[3px] rounded-full"
        style={{ background: 'linear-gradient(135deg, #1e1b4b, #0f172a)' }}
      />

      {/* SVG Avatar */}
      <svg
        viewBox="0 0 200 220"
        className="relative z-10"
        style={{ width: size - 10, height: size - 10 }}
      >
        <defs>
          <radialGradient id="faceGrad" cx="45%" cy="40%">
            <stop offset="0%" stopColor="#FDE8C8" />
            <stop offset="100%" stopColor={SKIN_SHADOW} />
          </radialGradient>
          <radialGradient id="blushGrad" cx="50%" cy="50%">
            <stop offset="0%" stopColor="#FF9EB5" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FF9EB5" stopOpacity="0" />
          </radialGradient>
          <clipPath id="faceClip">
            <ellipse cx="100" cy="110" rx="70" ry="82" />
          </clipPath>
          <filter id="softShadow">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.2" />
          </filter>
        </defs>

        {/* Neck */}
        <rect x="85" y="175" width="30" height="35" rx="8" fill={SKIN_SHADOW} />

        {/* Face */}
        <ellipse cx="100" cy="110" rx="70" ry="82" fill="url(#faceGrad)" filter="url(#softShadow)" />

        {/* Ears */}
        <ellipse cx="30" cy="112" rx="9" ry="13" fill={SKIN} />
        <ellipse cx="170" cy="112" rx="9" ry="13" fill={SKIN} />
        <ellipse cx="30" cy="112" rx="5" ry="8" fill={SKIN_SHADOW} />
        <ellipse cx="170" cy="112" rx="5" ry="8" fill={SKIN_SHADOW} />

        {/* Hair (behind face on top) */}
        <Hair gender={gender} hairColor={hairColor} name={name} />

        {/* Face details clipped to face */}
        <g clipPath="url(#faceClip)">
          {/* Blush circles for happy/excited */}
          {(displayEmotion === 'happy' || displayEmotion === 'excited') && (
            <>
              <ellipse cx="62" cy="118" rx="18" ry="12" fill="url(#blushGrad)" />
              <ellipse cx="138" cy="118" rx="18" ry="12" fill="url(#blushGrad)" />
            </>
          )}

          {/* Nose */}
          <ellipse cx="100" cy="113" rx="5" ry="3" fill={SKIN_SHADOW} opacity="0.5" />
          <path d="M 94 113 Q 100 118 106 113" fill="none" stroke={SKIN_SHADOW} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />

          {/* Eyebrows */}
          <Eyebrows emotion={displayEmotion} />

          {/* Eyes */}
          <EyePair emotion={displayEmotion} irisColor={irisColor} talking={isTalking} />

          {/* Mouth */}
          <Mouth emotion={displayEmotion} talking={isTalking} />
        </g>

        {/* Sparkles for excited */}
        {displayEmotion === 'excited' && (
          <g style={{ animation: 'sparkle 1.2s ease-in-out infinite alternate' }}>
            <text x="25" y="70" fontSize="14" textAnchor="middle">✨</text>
            <text x="175" y="65" fontSize="12" textAnchor="middle">⭐</text>
            <text x="18" y="130" fontSize="10" textAnchor="middle">✦</text>
            <text x="182" y="125" fontSize="10" textAnchor="middle">✦</text>
          </g>
        )}

        {/* Thinking bubble */}
        {displayEmotion === 'thinking' && (
          <g style={{ animation: 'float 2s ease-in-out infinite alternate' }}>
            <circle cx="155" cy="60" r="3" fill="rgba(139,92,246,0.6)" />
            <circle cx="163" cy="50" r="5" fill="rgba(139,92,246,0.6)" />
            <circle cx="172" cy="38" r="8" fill="rgba(139,92,246,0.6)" />
            <text x="172" y="42" fontSize="9" textAnchor="middle">💭</text>
          </g>
        )}
      </svg>
    </div>
  )
}
