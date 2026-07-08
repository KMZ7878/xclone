import React, { useState } from 'react'
import { Search, MoreHorizontal } from 'lucide-react'
import { getLevelData } from '../game/engine'
import { followUser } from '../game/social'
import { SUGGESTED_USERS } from '../data/comments'
import Avatar from './Avatar'

function fmtNum(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace('.0', '') + 'M'
  if (n >= 1_000)     return (n / 1_000).toFixed(1).replace('.0', '') + 'mil'
  return String(n)
}

// Assuntos do momento (conteúdo de exemplo — troque à vontade)
const TRENDS = [
  { category: 'Tecnologia · Assunto do Momento', topic: 'Inteligência Artificial', posts: '42,1 mil posts' },
  { category: 'Brasil · Assunto do Momento',      topic: '#XLocal',                 posts: '8.927 posts' },
  { category: 'Games · Assunto do Momento',       topic: 'Lançamento do mês',       posts: '15,3 mil posts' },
  { category: 'Música · Assunto do Momento',      topic: 'Top 50 Brasil',           posts: '5.604 posts' },
  { category: 'Esportes · Assunto do Momento',    topic: 'Rodada de domingo',       posts: '23,8 mil posts' },
]

export default function RightSidebar({ profile, posts, onProfileUpdate }) {
  const { current, next, progressPct, xpProgress, xpForNext } = getLevelData(profile.xp)
  const [showAll, setShowAll] = useState(false)

  const followingHandles = new Set((profile.followingList || []).map(u => u.handle))
  const candidates = SUGGESTED_USERS.filter(u => !followingHandles.has(u.handle))
  const suggestions = showAll ? candidates : candidates.slice(0, 3)

  const handleFollow = (u) => onProfileUpdate(followUser(profile, u))

  return (
    <div style={styles.wrap}>
      {/* Busca */}
      <div style={styles.searchBox}>
        <Search size={18} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
        <input style={styles.searchInput} placeholder="Buscar" />
      </div>

      {/* Card: O que está acontecendo */}
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>O que está acontecendo</h2>
        {TRENDS.map((t, i) => (
          <div key={i} style={styles.trendRow} className="hover-row">
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={styles.trendCategory}>{t.category}</p>
              <p style={styles.trendTopic}>{t.topic}</p>
              <p style={styles.trendPosts}>{t.posts}</p>
            </div>
            <button
              style={styles.moreBtn}
              title="Mais"
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(29,155,240,0.1)'; e.currentTarget.style.color = 'var(--accent)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)' }}
            >
              <MoreHorizontal size={18} />
            </button>
          </div>
        ))}
        <button style={styles.showMore}>Mostrar mais</button>
      </div>

      {/* Card: Seu progresso (jogo) */}
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Seu progresso</h2>
        <div style={styles.padded}>
          <div style={styles.levelRow}>
            <span style={styles.badge}>{current.badge}</span>
            <div style={{ flex: 1 }}>
              <p style={styles.levelName}>{current.name}</p>
              <p style={styles.levelSub}>Nível {current.level} · {fmtNum(profile.xp)} XP</p>
            </div>
          </div>
          <div style={styles.progressBg}>
            <div style={{ ...styles.progressFill, width: `${progressPct}%` }} />
          </div>
          <p style={styles.nextText}>
            {next
              ? <>Faltam <strong style={{ color: 'var(--text-primary)' }}>{xpForNext - xpProgress} XP</strong> para {next.badge} {next.name}</>
              : <span style={{ color: 'var(--gold)' }}>🏆 Nível máximo alcançado!</span>}
          </p>
        </div>
      </div>

      {/* Card: Quem seguir */}
      <div style={styles.card}>
        <h2 style={styles.cardTitle}>Quem seguir</h2>
        {suggestions.length === 0 ? (
          <p style={{ ...styles.padded, color: 'var(--text-secondary)', fontSize: 14 }}>
            Você já segue todos os sugeridos 🎉
          </p>
        ) : (
          suggestions.map((u) => (
            <div key={u.handle} style={styles.suggestRow} className="hover-row">
              <Avatar src={u.avatarImage} color={u.avatarColor} initials={u.name.slice(0, 2).toUpperCase()} size={40} fontSize={13} />
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <p style={styles.suggestName}>{u.name}</p>
                <p style={styles.suggestHandle}>@{u.handle}</p>
              </div>
              <button className="btn btn-white" style={styles.followBtn} onClick={() => handleFollow(u)}>
                Seguir
              </button>
            </div>
          ))
        )}
        {candidates.length > 3 && (
          <button style={styles.showMore} onClick={() => setShowAll(v => !v)}>
            {showAll ? 'Mostrar menos' : 'Mostrar mais'}
          </button>
        )}
      </div>

      {/* Rodapé */}
      <p style={styles.footer}>
        Termos de Serviço · Política de Privacidade · Cookies<br />
        XLocal — 100% local · © 2026
      </p>
    </div>
  )
}

const styles = {
  wrap: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    paddingTop: 8,
  },
  searchBox: {
    position: 'sticky',
    top: 0,
    zIndex: 10,
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    background: 'var(--bg-base)',        /* preto, igual aos cards */
    border: '1px solid var(--border)',   /* só a borda cinza */
    borderRadius: 999,
    padding: '10px 16px',
  },
  searchInput: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    fontSize: 15,
    color: 'var(--text-primary)',
  },
  card: {
    background: 'var(--bg-base)',        /* preto puro por dentro */
    border: '1px solid var(--border)',   /* só a borda é cinza */
    borderRadius: 16,
    overflow: 'hidden',
    paddingTop: 4,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 800,
    color: 'var(--text-primary)',
    padding: '12px 16px 8px',
  },
  padded: { padding: '4px 16px 16px', display: 'flex', flexDirection: 'column', gap: 12 },

  // Assuntos do momento
  trendRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 8,
    padding: '10px 16px',
  },
  trendCategory: { fontSize: 13, color: 'var(--text-secondary)' },
  trendTopic: { fontSize: 15, fontWeight: 700, color: 'var(--text-primary)', margin: '1px 0' },
  trendPosts: { fontSize: 13, color: 'var(--text-secondary)' },
  moreBtn: {
    background: 'transparent', border: 'none', cursor: 'pointer',
    color: 'var(--text-secondary)', width: 32, height: 32, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
    transition: 'background 0.15s, color 0.15s',
  },

  // Seu progresso
  levelRow: { display: 'flex', alignItems: 'center', gap: 12 },
  badge: { fontSize: 30, lineHeight: 1 },
  levelName: { fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' },
  levelSub: { fontSize: 13, color: 'var(--text-secondary)' },
  progressBg: {
    height: 8,
    background: '#2f3336',
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, var(--accent), #8b5cf6)',
    borderRadius: 999,
    transition: 'width 0.6s cubic-bezier(.34,1.56,.64,1)',
  },
  nextText: {
    fontSize: 13,
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
  },

  // Quem seguir
  suggestRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 16px',
  },
  suggestName: {
    fontWeight: 700, fontSize: 15, color: 'var(--text-primary)',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  suggestHandle: { fontSize: 14, color: 'var(--text-secondary)' },
  followBtn: { padding: '6px 16px', fontSize: 14, flexShrink: 0 },

  showMore: {
    background: 'transparent',
    border: 'none',
    color: 'var(--accent)',
    fontSize: 15,
    cursor: 'pointer',
    textAlign: 'left',
    padding: '14px 16px',
    width: '100%',
  },
  footer: {
    fontSize: 13,
    color: 'var(--text-secondary)',
    lineHeight: 1.6,
    padding: '0 16px',
  },
}
