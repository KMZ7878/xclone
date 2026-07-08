import React, { useState, useRef } from 'react'
import { Image as ImageIcon, X as XIcon, Sparkles } from 'lucide-react'
import PostCard from './PostCard'
import Avatar from './Avatar'
import { publishPost } from '../game/publish'

const MAX_CHARS = 280

export default function Feed({ posts, profile, onDeletePost, onPostPublished }) {
  const [tab, setTab] = useState('para-voce')

  return (
    <div>
      {/* Header sticky */}
      <header className="section-header">
        <div style={styles.headerTitleRow}>
          <h1 style={styles.headerTitle}>Página Inicial</h1>
        </div>
        <div style={styles.tabs}>
          <TabBtn label="Para você"  active={tab === 'para-voce'} onClick={() => setTab('para-voce')} />
          <TabBtn label="Seguindo"   active={tab === 'seguindo'}  onClick={() => setTab('seguindo')} />
        </div>
      </header>

      {/* Composer inline */}
      <InlineComposer profile={profile} onPostPublished={onPostPublished} />

      {/* Posts */}
      {posts.length === 0 ? (
        <div style={styles.empty}>
          <p style={styles.emptyTitle}>Bem-vindo ao XLocal!</p>
          <p style={styles.emptyText}>
            Faça seu primeiro post e comece a ganhar seguidores e XP.
            Quem sabe ele não viraliza? 🔥
          </p>
        </div>
      ) : (
        <div>
          {posts.map(post => (
            <PostCard
              key={post.id}
              post={post}
              profile={profile}
              onDelete={onDeletePost}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function TabBtn({ label, active, onClick }) {
  return (
    <button style={styles.tab} className="hover-row" onClick={onClick}>
      <span style={{ ...styles.tabLabel, fontWeight: active ? 700 : 500, color: active ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
        {label}
      </span>
      {active && <span style={styles.tabUnderline} />}
    </button>
  )
}

function InlineComposer({ profile, onPostPublished }) {
  const [text, setText] = useState('')
  const [imageDataUrl, setImageDataUrl] = useState(null)
  const [publishing, setPublishing] = useState(false)
  const [result, setResult] = useState(null)
  const fileRef = useRef(null)

  const charsLeft = MAX_CHARS - text.length
  const canPost = text.trim().length > 0 && !publishing

  const handleImage = e => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setImageDataUrl(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handlePost = async () => {
    if (!canPost) return
    setPublishing(true)
    await new Promise(r => setTimeout(r, 500))
    const { post, updatedProfile, result } = publishPost({ profile, text, image: imageDataUrl })
    onPostPublished(post, updatedProfile, { stay: true })
    setResult(result)
    setText('')
    setImageDataUrl(null)
    setPublishing(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div style={styles.composer}>
      {result && <ResultReveal result={result} onClose={() => setResult(null)} />}
      <div style={styles.composerRow}>
        <Avatar
          src={profile.avatarImage}
          color={profile.avatarColor}
          initials={profile.avatarInitials}
          size={40}
        />
        <div style={{ flex: 1 }}>
          <textarea
            style={styles.textarea}
            placeholder="O que está acontecendo?"
            value={text}
            onChange={e => setText(e.target.value.slice(0, MAX_CHARS))}
            rows={1}
            onInput={e => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px' }}
          />

          {imageDataUrl && (
            <div style={styles.imgWrap}>
              <img src={imageDataUrl} alt="preview" style={styles.img} />
              <button style={styles.imgRemove} onClick={() => setImageDataUrl(null)}>
                <XIcon size={16} />
              </button>
            </div>
          )}

          <div style={styles.composerFooter}>
            <button
              style={styles.iconBtn}
              onClick={() => fileRef.current.click()}
              title="Adicionar imagem"
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(29,155,240,0.1)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <ImageIcon size={20} style={{ color: 'var(--accent)' }} />
            </button>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImage} />

            <div style={styles.footerRight}>
              {text.length > 0 && (
                <span style={{ ...styles.charCount, color: charsLeft < 20 ? 'var(--red)' : 'var(--text-secondary)' }}>
                  {charsLeft}
                </span>
              )}
              <button
                className="btn btn-primary"
                onClick={handlePost}
                disabled={!canPost}
                style={{ opacity: canPost ? 1 : 0.5, padding: '8px 20px' }}
              >
                {publishing ? 'Postando…' : 'Postar'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ResultReveal({ result, onClose }) {
  const { interactions, xpGained, newFollowers, prevFollowers } = result
  const followerGain = newFollowers - prevFollowers
  const viral = interactions.viral
  return (
    <div
      className="anim-fade"
      style={{
        ...styles.reveal,
        borderColor: viral ? 'var(--viral-color)' : 'var(--border)',
        background: viral ? 'rgba(255,122,0,0.08)' : 'rgba(29,155,240,0.06)',
      }}
    >
      <div style={styles.revealTop}>
        <span style={styles.revealTitle}>
          {viral ? <><Sparkles size={16} style={{ verticalAlign: -3, color: 'var(--viral-color)' }} /> SEU POST VIRALIZOU!</> : 'Post publicado!'}
        </span>
        <button style={styles.revealClose} onClick={onClose}><XIcon size={15} /></button>
      </div>
      <div style={styles.revealStats}>
        <span>❤️ {interactions.likes}</span>
        <span>💬 {interactions.comments}</span>
        <span>🔁 {interactions.retweets}</span>
        <span style={{ color: 'var(--green)' }}>⚡ +{xpGained} XP</span>
        {followerGain > 0 && <span style={{ color: 'var(--accent)' }}>👥 +{followerGain}</span>}
      </div>
    </div>
  )
}

const styles = {
  headerTitleRow: { padding: '12px 16px 0' },
  headerTitle: { fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' },
  tabs: { display: 'flex', marginTop: 8 },
  tab: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    padding: '14px 0 0',
    cursor: 'pointer',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    height: 53,
  },
  tabLabel: { fontSize: 15 },
  tabUnderline: {
    marginTop: 'auto',
    width: 56,
    height: 4,
    borderRadius: 999,
    background: 'var(--accent)',
  },
  composer: {
    borderBottom: '1px solid var(--border)',
    padding: '8px 16px',
  },
  composerRow: { display: 'flex', gap: 12, paddingTop: 6 },
  avatar: {
    width: 40, height: 40,
    borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 15, color: '#fff',
    flexShrink: 0,
  },
  textarea: {
    width: '100%',
    background: 'transparent',
    border: 'none',
    fontSize: 20,
    lineHeight: 1.4,
    color: 'var(--text-primary)',
    resize: 'none',
    padding: '10px 0',
    overflow: 'hidden',
    fontFamily: 'var(--font-body)',
  },
  imgWrap: { position: 'relative', display: 'inline-block', marginBottom: 8 },
  img: { maxWidth: '100%', maxHeight: 320, borderRadius: 16, objectFit: 'cover', display: 'block' },
  imgRemove: {
    position: 'absolute', top: 8, left: 8,
    background: 'rgba(0,0,0,0.7)', color: '#fff', border: 'none',
    borderRadius: '50%', width: 30, height: 30, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  composerFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTop: '1px solid var(--border)',
    paddingTop: 10,
    marginTop: 4,
  },
  iconBtn: {
    background: 'transparent', border: 'none', cursor: 'pointer',
    width: 34, height: 34, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.15s',
  },
  footerRight: { display: 'flex', alignItems: 'center', gap: 14 },
  charCount: { fontSize: 14, fontFamily: 'var(--font-mono)' },
  reveal: {
    border: '1px solid var(--border)',
    borderRadius: 14,
    padding: '10px 14px',
    marginBottom: 10,
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  revealTop: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  revealTitle: { fontWeight: 800, fontSize: 15, color: 'var(--text-primary)', letterSpacing: 0.2 },
  revealClose: {
    background: 'transparent', border: 'none', color: 'var(--text-secondary)',
    cursor: 'pointer', display: 'flex', padding: 2,
  },
  revealStats: { display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 14, fontFamily: 'var(--font-mono)' },
  empty: {
    textAlign: 'center',
    padding: '48px 32px',
    color: 'var(--text-secondary)',
  },
  emptyTitle: { fontWeight: 800, fontSize: 24, color: 'var(--text-primary)', marginBottom: 8 },
  emptyText: { fontSize: 15, lineHeight: 1.5, maxWidth: 360, margin: '0 auto' },
}
