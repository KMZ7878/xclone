import React, { useState } from 'react'
import { createProfile } from '../game/storage'

const AVATAR_COLORS = [
  '#1d9bf0','#e91e8c','#ff5722','#9c27b0',
  '#4caf50','#ff9800','#00bcd4','#f44336',
]

export default function Setup({ onComplete }) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    displayName: '',
    username: '',
    bio: '',
    avatarColor: AVATAR_COLORS[0],
  })
  const [error, setError] = useState('')

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleNext = () => {
    if (step === 0) {
      if (!form.displayName.trim()) { setError('Coloca seu nome!'); return }
      if (!form.username.trim()) { setError('Coloca um @username!'); return }
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(form.username)) {
        setError('Username: 3–20 chars, só letras/números/_')
        return
      }
    }
    setError('')
    if (step < 2) { setStep(s => s + 1) }
    else {
      const profile = createProfile(form)
      onComplete(profile)
    }
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.card} className="anim-fade">
        {/* Logo */}
        <div style={styles.logo}>
          <svg viewBox="0 0 24 24" width={40} height={40} fill="var(--text-primary)" aria-hidden="true">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </div>
        <p style={styles.subtitle}>Versão local, 100% sua.</p>

        {/* Progress dots */}
        <div style={styles.dots}>
          {[0,1,2].map(i => (
            <div key={i} style={{ ...styles.dot, background: i <= step ? 'var(--accent)' : 'var(--border)' }} />
          ))}
        </div>

        {step === 0 && (
          <div style={styles.section} className="anim-fade">
            <h2 style={styles.heading}>Quem é você?</h2>
            <input
              style={styles.input}
              placeholder="Nome de exibição"
              value={form.displayName}
              onChange={e => update('displayName', e.target.value)}
              maxLength={50}
            />
            <input
              style={styles.input}
              placeholder="@username (sem o @)"
              value={form.username}
              onChange={e => update('username', e.target.value.replace(/\s/g,'').toLowerCase())}
              maxLength={20}
            />
          </div>
        )}

        {step === 1 && (
          <div style={styles.section} className="anim-fade">
            <h2 style={styles.heading}>Sua bio</h2>
            <textarea
              style={{ ...styles.input, height: 90, resize: 'none' }}
              placeholder="Fale algo sobre você (opcional)"
              value={form.bio}
              onChange={e => update('bio', e.target.value)}
              maxLength={160}
            />
            <p style={{ color: 'var(--text-secondary)', fontSize: 12, textAlign:'right' }}>
              {form.bio.length}/160
            </p>
          </div>
        )}

        {step === 2 && (
          <div style={styles.section} className="anim-fade">
            <h2 style={styles.heading}>Escolha sua cor</h2>
            <div style={styles.colorGrid}>
              {AVATAR_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => update('avatarColor', c)}
                  style={{
                    ...styles.colorBtn,
                    background: c,
                    outline: form.avatarColor === c ? `3px solid white` : 'none',
                  }}
                />
              ))}
            </div>
            {/* Preview */}
            <div style={styles.avatarPreview}>
              <div style={{ ...styles.avatar, background: form.avatarColor }}>
                {form.displayName.slice(0,2).toUpperCase()}
              </div>
              <div>
                <p style={{ fontWeight: 700 }}>{form.displayName || 'Seu Nome'}</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>@{form.username || 'username'}</p>
              </div>
            </div>
          </div>
        )}

        {error && <p style={styles.error}>{error}</p>}

        <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center', marginTop: 8 }} onClick={handleNext}>
          {step < 2 ? 'Continuar →' : '🚀 Criar conta e jogar!'}
        </button>
      </div>
    </div>
  )
}

const styles = {
  overlay: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'var(--bg-void)',
    padding: 20,
  },
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 20,
    padding: '36px 32px',
    width: '100%',
    maxWidth: 420,
  },
  logo: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    color: 'var(--text-secondary)',
    fontSize: 13,
    marginBottom: 24,
  },
  dots: {
    display: 'flex',
    gap: 6,
    justifyContent: 'center',
    marginBottom: 28,
  },
  dot: {
    width: 8, height: 8,
    borderRadius: 999,
    transition: 'background 0.3s',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    marginBottom: 16,
  },
  heading: {
    fontSize: 20,
    fontWeight: 700,
    marginBottom: 4,
  },
  input: {
    width: '100%',
    padding: '12px 14px',
    fontSize: 15,
    borderRadius: 10,
  },
  colorGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: 10,
    marginBottom: 16,
  },
  colorBtn: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 12,
    border: 'none',
    cursor: 'pointer',
    transition: 'transform 0.15s',
  },
  avatarPreview: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 14px',
    background: 'var(--bg-raised)',
    borderRadius: 12,
  },
  avatar: {
    width: 48, height: 48,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: 16,
    color: '#fff',
    flexShrink: 0,
  },
  error: {
    color: 'var(--red)',
    fontSize: 13,
    marginBottom: 8,
  },
}
