// ============================================================
//  STORAGE — All game state persisted in localStorage
// ============================================================

import { syncFollowersList } from './social'

const KEYS = {
  PROFILE:  'xloc_profile',
  POSTS:    'xloc_posts',
  FEED:     'xloc_feed',
  SETTINGS: 'xloc_settings',
}

// ---------- Profile ----------
export function loadProfile() {
  const raw = localStorage.getItem(KEYS.PROFILE)
  if (!raw) return null
  return JSON.parse(raw)
}

export function saveProfile(profile) {
  localStorage.setItem(KEYS.PROFILE, JSON.stringify(profile))
}

export function createProfile(data) {
  const profile = {
    username: data.username,
    displayName: data.displayName,
    bio: data.bio || '',
    avatarColor: data.avatarColor || '#1d9bf0',
    avatarInitials: data.displayName.slice(0, 2).toUpperCase(),
    avatarImage: data.avatarImage || null,
    coverImage: data.coverImage || null,
    followers: 3,
    following: 0,
    followersList: [],
    followingList: [],
    xp: 0,
    joinedAt: Date.now(),
    lastSeenAt: Date.now(),
  }
  profile.followersList = syncFollowersList(profile)
  saveProfile(profile)
  return profile
}

// ---------- Posts ----------
export function loadPosts() {
  const raw = localStorage.getItem(KEYS.POSTS)
  if (!raw) return []
  return JSON.parse(raw)
}

export function savePost(post) {
  const posts = loadPosts()
  posts.unshift(post)          // newest first
  localStorage.setItem(KEYS.POSTS, JSON.stringify(posts))
  return posts
}

export function updatePost(postId, updates) {
  const posts = loadPosts()
  const idx = posts.findIndex(p => p.id === postId)
  if (idx === -1) return posts
  posts[idx] = { ...posts[idx], ...updates }
  localStorage.setItem(KEYS.POSTS, JSON.stringify(posts))
  return posts
}

export function deletePost(postId) {
  const posts = loadPosts().filter(p => p.id !== postId)
  localStorage.setItem(KEYS.POSTS, JSON.stringify(posts))
  return posts
}

// ---------- Helpers ----------
export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export function resetAll() {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k))
}
