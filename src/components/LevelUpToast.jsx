import React, { useEffect, useState } from 'react'

export default function LevelUpToast({ levelData, onDone }) {
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false)
      setTimeout(onDone, 400)
    }, 4000)
    return () => clearTimeout(t)
  }, [])

  return (
    <div style={{
      ...styles.toast,
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(-20px)',
    }}>
      <span style={styles.badge}>{levelData.badge}</span>
      <div>
        <p style={styles.title}>LEVEL UP! 🎉</p>
        <p style={styles.sub}>Você é agora: <strong>{levelData.name}</strong> — Nível {levelData.level}</p>
      </div>
    </div>
  )
}

const styles = {
  toast: {
    position: 'fixed',
    top: 24,
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'linear-gradient(135deg, #1d9bf0, #9c5bff)',
    color: '#fff',
    borderRadius: 16,
    padding: '14px 24px',
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
    zIndex: 9999,
    transition: 'all 0.4s cubic-bezier(.34,1.56,.64,1)',
    animation: 'levelUp 0.5s cubic-bezier(.34,1.56,.64,1) both',
  },
  badge: { fontSize: 36 },
  title: { fontWeight: 900, fontSize: 18, letterSpacing: -0.5 },
  sub: { fontSize: 14, opacity: 0.9 },
}
