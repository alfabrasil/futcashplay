import { PROFILE_STORAGE_KEY, ROOMS_STORAGE_KEY, ROOM_TTL_MS } from './constants'
import { buildDefaultHandle, createId } from './helpers'

const safeParse = (value, fallback) => {
  try {
    return JSON.parse(value)
  } catch {
    return fallback
  }
}

export const loadProfile = () => {
  if (typeof window === 'undefined') {
    return { sessionId: createId('session'), handle: buildDefaultHandle(), createdAt: Date.now() }
  }

  const stored = safeParse(window.localStorage.getItem(PROFILE_STORAGE_KEY), null)
  if (stored?.sessionId && stored?.handle) {
    return stored
  }

  const nextProfile = {
    sessionId: createId('session'),
    handle: buildDefaultHandle(),
    createdAt: Date.now()
  }

  window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(nextProfile))
  return nextProfile
}

export const saveProfile = (profile) => {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
}

export const loadRooms = () => {
  if (typeof window === 'undefined') {
    return []
  }

  const rooms = safeParse(window.localStorage.getItem(ROOMS_STORAGE_KEY), [])
  return Array.isArray(rooms) ? rooms : []
}

export const saveRooms = (rooms) => {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(ROOMS_STORAGE_KEY, JSON.stringify(rooms))
}

export const cleanupRooms = (rooms) => {
  const threshold = Date.now() - ROOM_TTL_MS

  return rooms.filter((room) => {
    if (!room?.updatedAt) {
      return true
    }

    if (room.status === 'live') {
      return true
    }

    return room.updatedAt >= threshold
  })
}
