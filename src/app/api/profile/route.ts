import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import crypto from 'crypto'

const DATA_DIR = path.join(process.cwd(), 'data')
const USERS_FILE = path.join(DATA_DIR, 'users.json')

type StoredUser = {
  id: string
  username: string
  pinHash: string
  createdAt: string
}

async function readUsers(): Promise<StoredUser[]> {
  try {
    const raw = await fs.readFile(USERS_FILE, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return []
  }
}

async function writeUsers(users: StoredUser[]) {
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2))
}

function hashPin(pin: string, userId: string) {
  return crypto.createHash('sha256').update(`${pin}:${userId}`).digest('hex')
}

async function readMemory(userId: string) {
  try {
    const file = path.join(DATA_DIR, `memory_${userId}.json`)
    const raw = await fs.readFile(file, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return null
  }
}

async function writeMemory(userId: string, memory: unknown) {
  await fs.mkdir(DATA_DIR, { recursive: true })
  const file = path.join(DATA_DIR, `memory_${userId}.json`)
  await fs.writeFile(file, JSON.stringify(memory, null, 2))
}

// POST /api/profile — register, login, or save memory
export async function POST(req: NextRequest) {
  const body = await req.json()
  const { action, username, pin, userId, memory } = body

  if (action === 'register') {
    const users = await readUsers()
    const exists = users.find(u => u.username.toLowerCase() === username.toLowerCase())
    if (exists) {
      return NextResponse.json({ error: '该用户名已存在' }, { status: 409 })
    }
    const id = crypto.randomUUID()
    const newUser: StoredUser = {
      id,
      username,
      pinHash: hashPin(pin, id),
      createdAt: new Date().toISOString(),
    }
    users.push(newUser)
    await writeUsers(users)
    return NextResponse.json({ userId: id, username })
  }

  if (action === 'login') {
    const users = await readUsers()
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase())
    if (!user) return NextResponse.json({ error: '用户不存在' }, { status: 404 })
    if (hashPin(pin, user.id) !== user.pinHash) {
      return NextResponse.json({ error: 'PIN 码错误' }, { status: 401 })
    }
    const mem = await readMemory(user.id)
    return NextResponse.json({ userId: user.id, username: user.username, memory: mem })
  }

  if (action === 'save' && userId && memory) {
    await writeMemory(userId, memory)
    return NextResponse.json({ ok: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}

// GET /api/profile?userId=xxx — load memory
export async function GET(req: NextRequest) {
  const userId = req.nextUrl.searchParams.get('userId')
  if (!userId) return NextResponse.json({ error: 'Missing userId' }, { status: 400 })
  const mem = await readMemory(userId)
  return NextResponse.json({ memory: mem })
}
