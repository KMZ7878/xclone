import React, { useState, useEffect } from 'react'
import Setup from './components/Setup'
import Sidebar from './components/Sidebar'
import RightSidebar from './components/RightSidebar'
import Feed from './components/Feed'
import Composer from './components/Composer'
import ProfileView from './components/ProfileView'
import ConfigPanel from './components/ConfigPanel'
import LevelUpToast from './components/LevelUpToast'
import { loadProfile, saveProfile, loadPosts, deletePost, resetAll } from './game/storage'
import { getLevelData, passiveFollowerGrowth } from './game/engine'
import { withSyncedFollowers } from './game/social'

export default function App() {
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [activeTab, setActiveTab] = useState('feed')
  const [levelUpData, setLevelUpData] = useState(null)
  const [loading, setLoading] = useState(true)

  // Boot: carrega do localStorage
  useEffect(() => {
    const savedProfile = loadProfile()
    if (savedProfile) {
      const minutesAway = (Date.now() - savedProfile.lastSeenAt) / 60000
      const levelData = getLevelData(savedProfile.xp)
      const newFollowers = passiveFollowerGrowth(savedProfile.followers, levelData, minutesAway)
      // Migração: garante os campos novos em perfis antigos
      const updated = withSyncedFollowers({
        ...savedProfile,
        followers: newFollowers,
        lastSeenAt: Date.now(),
        avatarImage: savedProfile.avatarImage ?? null,
        coverImage: savedProfile.coverImage ?? null,
        followersList: savedProfile.followersList || [],
        followingList: savedProfile.followingList || [],
        following: savedProfile.following ?? (savedProfile.followingList?.length || 0),
      })
      saveProfile(updated)
      setProfile(updated)
      setPosts(loadPosts())
    }
    setLoading(false)
  }, [])

  // Salva lastSeenAt ao sair
  useEffect(() => {
    if (!profile) return
    const handleUnload = () => saveProfile({ ...profile, lastSeenAt: Date.now() })
    window.addEventListener('beforeunload', handleUnload)
    return () => window.removeEventListener('beforeunload', handleUnload)
  }, [profile])

  const handleSetupComplete = (newProfile) => {
    setProfile(newProfile)
    setActiveTab('feed')
  }

  const handlePostPublished = (post, updatedProfile, { stay = false } = {}) => {
    const oldLevel = getLevelData(profile.xp).current.level
    const newLevel = getLevelData(updatedProfile.xp).current.level

    saveProfile(updatedProfile)
    setProfile(updatedProfile)
    setPosts(loadPosts())
    if (!stay) setActiveTab('feed')

    if (newLevel > oldLevel) {
      setLevelUpData(getLevelData(updatedProfile.xp).current)
    }
  }

  const handleProfileUpdate = (updated) => {
    saveProfile(updated)
    setProfile(updated)
  }

  const handleLogout = () => {
    resetAll()
    setProfile(null)
    setPosts([])
    setActiveTab('feed')
  }

  const handleDeletePost = (postId) => setPosts(deletePost(postId))

  if (loading) {
    return (
      <div style={styles.loading}>
        <Logo size={56} />
      </div>
    )
  }

  if (!profile) {
    return <Setup onComplete={handleSetupComplete} />
  }

  return (
    <div className="app">
      {levelUpData && (
        <LevelUpToast levelData={levelUpData} onDone={() => setLevelUpData(null)} />
      )}

      {/* Coluna esquerda */}
      <div className="col-left">
        <div className="col-left-inner">
          <Sidebar
            profile={profile}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onLogout={handleLogout}
          />
        </div>
      </div>

      {/* Coluna central */}
      <main className="col-center">
        {activeTab === 'feed' && (
          <Feed
            posts={posts}
            profile={profile}
            onDeletePost={handleDeletePost}
            onPostPublished={handlePostPublished}
          />
        )}
        {activeTab === 'post' && (
          <Composer
            profile={profile}
            onPostPublished={handlePostPublished}
          />
        )}
        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            posts={posts}
            onProfileUpdate={handleProfileUpdate}
            onDeletePost={handleDeletePost}
          />
        )}
        {activeTab === 'config' && <ConfigPanel />}
      </main>

      {/* Coluna direita */}
      <div className="col-right">
        <div className="col-right-inner">
          <RightSidebar
            profile={profile}
            posts={posts}
            onProfileUpdate={handleProfileUpdate}
          />
        </div>
      </div>
    </div>
  )
}

function Logo({ size = 28 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="var(--text-primary)">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

const styles = {
  loading: {
    height: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg-void)',
    animation: 'pulse 1s ease-in-out infinite',
  },
}
