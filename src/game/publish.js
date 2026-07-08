// ============================================================
//  PUBLISH — lógica compartilhada de publicação de post
//  Usada pelo composer inline (Feed) e pela aba Postar.
//  Toda a aleatoriedade/progressão vem de game/engine.js
// ============================================================

import { getLevelData, generateInteractions, calcXP, growFollowers } from './engine'
import { withSyncedFollowers } from './social'
import { pickComments } from '../data/comments'
import { savePost, generateId } from './storage'

export function publishPost({ profile, text, image }) {
  const levelData = getLevelData(profile.xp)
  const interactions = generateInteractions(levelData, profile.followers)
  const xpGained = calcXP(interactions)
  const newFollowers = growFollowers(profile.followers, levelData)
  const comments = pickComments(interactions.comments, interactions.viral)

  const post = {
    id: generateId(),
    text: text.trim(),
    image: image || null,
    createdAt: Date.now(),
    interactions,
    comments,
    xpGained,
    viral: interactions.viral, // usado pelo PostCard p/ destacar virais
  }

  const updatedProfile = withSyncedFollowers({
    ...profile,
    xp: profile.xp + xpGained,
    followers: newFollowers,
  })

  savePost(post)

  return {
    post,
    updatedProfile,
    result: {
      post,
      xpGained,
      interactions,
      newFollowers,
      prevFollowers: profile.followers,
    },
  }
}
