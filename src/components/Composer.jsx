import React, { useState, useRef } from 'react'
import { Image as ImageIcon, X as XIcon, Sparkles } from 'lucide-react'
import { publishPost } from '../game/publish'
import Avatar from './Avatar'

const MAX_CHARS = 280

export default function Composer({ profile, onPostPublished }) {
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
    setResult(null)
    await new Promise(r => setTimeout(r, 700))
    const { post, updatedProfile, result } = publishPost({ profile, text, image: imageDataUrl })
    onPostPublished(post, updatedProfile, { stay: true })
    setResult(result)
    setText('')
    setImageDataUrl(null)
    setPublishing(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div>
      <header className="section-header" style={styles.header}>
        <h1 style={styles.headerTitle}>Postar</h1>
      </header>

      <div style={styles.composer}>
        <div style={styles.row}>
          <Avatar
            src={profile.avatarImage}
            color={profile.avatarColor}
            initials={profile.avatarInitials}
            size={44}
            fontSize={16}
          />
          <div style={{ flex: 1 }}>
            <textarea
              style={styles.textarea}
              placeholder="O que está acontecendo?"
              value={text}
              onChange={e => setText(e.target.value.slice(0, MAX_CHARS))}
              rows={3}
              autoFocus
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

            <div style={styles.footer}>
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
                  style={{ opacity: canPost ? 1 : 0.5, padding: '9px 22px' }}
                >
                  {publishing ? 'Postando…' : 'Postar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {result && <ResultCard result={result} />}
    </div>
  )
}

function ResultCard({ result }) {
  const { xpGained, interactions, newFollowers, prevFollowers } = result
  const followerGain = newFollowers - prevFollowers
  const viral = interactions.viral

  return (
    <div
      className="anim-fade"
      style={{ ...styles.resultCard, ...(viral ? styles.resultViral : {}) }}
    >
      {viral && (
        <div style={styles.viralAlert}>
          <Sparkles size={18} /> SEU POST VIRALIZOU! <Sparkles size={18} />
        </div>
      )}
      <h3 style={styles.resultTitle}>
        {viral ? 'Uau! Que post! 🚀' : 'Post publicado! ✅'}
      </h3>

      <div style={styles.grid}>
        <ResultStat icon="❤️" label="Likes" value={interactions.likes} />
        <ResultStat icon="💬" label="Comentários" value={interactions.comments} />
        <ResultStat icon="🔁" label="Retweets" value={interactions.retweets} />
        <ResultStat icon="⚡" label="XP ganho" value={`+${xpGained}`} highlight />
      </div>

      {followerGain > 0 && (
        <div style={styles.followerGain}>
          👥 +{followerGain} novo{followerGain !== 1 ? 's' : ''} seguidor{followerGain !== 1 ? 'es' : ''}!
          Agora você tem <strong>{newFollowers}</strong>.
        </div>
      )}
    </div>
  )
}

function ResultStat({ icon, label, value, highlight }) {
  return (
    <div style={styles.resultStat}>
      <span style={{ fontSize: 20 }}>{icon}</span>
      <span style={{ ...styles.resultValue, color: highlight ? 'var(--green)' : 'var(--text-primary)' }}>
        {value}
      </span>
      <span style={styles.resultLabel}>{label}</span>
    </div>
  )
}

const styles = {
  header: { padding: '0 16px', height: 53, display: 'flex', alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' },
  composer: { borderBottom: '1px solid var(--border)', padding: '12px 16px' },
  row: { display: 'flex', gap: 12 },
  avatar: {
    width: 44, height: 44,
    borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 16, color: '#fff',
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
    minHeight: 80,
    overflow: 'hidden',
    fontFamily: 'var(--font-body)',
  },
  imgWrap: { position: 'relative', display: 'inline-block', marginBottom: 8 },
  img: { maxWidth: '100%', maxHeight: 360, borderRadius: 16, objectFit: 'cover', display: 'block' },
  imgRemove: {
    position: 'absolute', top: 8, left: 8,
    background: 'rgba(0,0,0,0.7)', color: '#fff', border: 'none',
    borderRadius: '50%', width: 30, height: 30, cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTop: '1px solid var(--border)',
    paddingTop: 12,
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
  resultCard: {
    margin: 16,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 16,
    padding: '18px',
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  resultViral: {
    borderColor: 'var(--viral-color)',
    boxShadow: '0 0 24px rgba(255,122,0,0.18)',
  },
  viralAlert: {
    background: 'linear-gradient(90deg, #ff7a00, #ff9d00)',
    color: '#fff',
    fontWeight: 900,
    textAlign: 'center',
    padding: '8px 0',
    borderRadius: 12,
    fontSize: 16,
    letterSpacing: 0.5,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    animation: 'pulse 1s ease-in-out 3',
  },
  resultTitle: { fontSize: 18, fontWeight: 800, color: 'var(--text-primary)' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 },
  resultStat: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
    background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: '12px 6px',
  },
  resultValue: { fontWeight: 800, fontSize: 17, fontFamily: 'var(--font-mono)' },
  resultLabel: { fontSize: 11, color: 'var(--text-secondary)' },
  followerGain: {
    background: 'rgba(29,155,240,0.1)',
    color: 'var(--accent)',
    border: '1px solid rgba(29,155,240,0.3)',
    borderRadius: 12,
    padding: '10px 14px',
    fontSize: 14,
  },
}
