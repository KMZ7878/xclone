import React, { useState } from 'react'
import {
  Home, Search, Bell, Mail, Bookmark, Rocket, User,
  MoreHorizontal, Database, Settings, HelpCircle, UserPlus, LogOut,
} from 'lucide-react'
import { getLevelData } from '../game/engine'
import Avatar from './Avatar'

function XLogo({ size = 27 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="var(--text-primary)">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

// Ícone "Grok" (círculo com risco) — apenas decorativo
function GrokIcon({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <line x1="8" y1="16" x2="16" y2="8" />
    </svg>
  )
}

export default function Sidebar({ profile, activeTab, setActiveTab, onLogout }) {
  const { current } = getLevelData(profile.xp)
  const [moreOpen, setMoreOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)

  // Itens reais navegam; os decorativos só existem pelo visual (igual ao X).
  const navItems = [
    { id: 'feed',          icon: Home,     label: 'Página Inicial', fillable: true, dot: true },
    { id: 'explore',       icon: Search,   label: 'Explorar',        decorative: true },
    { id: 'notifications', icon: Bell,     label: 'Notificações',    decorative: true },
    { id: 'messages',      icon: Mail,     label: 'Bate-papo',       decorative: true },
    { id: 'grok',          icon: GrokIcon, label: 'Grok',            decorative: true },
    { id: 'bookmarks',     icon: Bookmark, label: 'Itens salvos',    decorative: true },
    { id: 'studio',        icon: Rocket,   label: 'Creator Studio',  decorative: true },
    { id: 'premium',       icon: () => <XLogo size={24} />, label: 'Premium', decorative: true, badge: '50% de desconto' },
    { id: 'profile',       icon: User,     label: 'Perfil',          fillable: true },
  ]

  const handleNav = (item) => {
    if (item.decorative) return
    setActiveTab(item.id)
  }

  const handleLogout = () => {
    setAccountOpen(false)
    if (window.confirm(`Sair de @${profile.username}? Sua sessão local será encerrada.`)) {
      onLogout()
    }
  }

  return (
    <aside style={styles.sidebar}>
      {/* Logo */}
      <button style={styles.logoBtn} onClick={() => setActiveTab('feed')} aria-label="Início"
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
      >
        <XLogo />
      </button>

      {/* Nav */}
      <nav style={styles.nav}>
        {navItems.map(item => {
          const active = activeTab === item.id
          const Icon = item.icon
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item)}
              style={styles.navBtn}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <span style={styles.iconWrap}>
                <Icon
                  size={26}
                  strokeWidth={active ? 2.6 : 1.9}
                  fill={active && item.fillable ? 'currentColor' : 'none'}
                />
                {item.dot && <span style={styles.blueDot} />}
              </span>
              <span className="nav-label" style={{ ...styles.navLabel, fontWeight: active ? 800 : 500 }}>
                {item.label}
              </span>
              {item.badge && <span className="nav-label" style={styles.badge}>{item.badge}</span>}
            </button>
          )
        })}

        {/* Mais (abre menu) */}
        <div style={{ position: 'relative', alignSelf: 'flex-start' }}>
          <button
            onClick={() => { setMoreOpen(v => !v); setAccountOpen(false) }}
            style={styles.navBtn}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
          >
            <span style={styles.iconWrap}>
              <MoreHorizontal size={26} strokeWidth={1.9} style={moreIconCircle} />
            </span>
            <span className="nav-label" style={styles.navLabel}>Mais</span>
          </button>

          {moreOpen && (
            <div style={{ ...styles.menu, bottom: 'calc(100% + 6px)', left: 0, minWidth: 240 }} className="anim-fade">
              <MenuItem icon={<Database size={20} />} label="Configurar BD"
                onClick={() => { setActiveTab('config'); setMoreOpen(false) }} bold />
              <MenuItem icon={<Settings size={20} />} label="Configurações e privacidade" onClick={() => setMoreOpen(false)} />
              <MenuItem icon={<HelpCircle size={20} />} label="Central de Ajuda" onClick={() => setMoreOpen(false)} />
            </div>
          )}
        </div>

        {/* Botão Postar */}
        <button
          className="postar-btn"
          style={styles.postarBtn}
          onClick={() => setActiveTab('post')}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--accent-hover)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'var(--accent)')}
        >
          <span className="postar-label">Postar</span>
        </button>
      </nav>

      {/* Perfil (rodapé) + menu de conta */}
      <div style={{ position: 'relative' }}>
        {accountOpen && (
          <div style={{ ...styles.menu, bottom: 'calc(100% + 10px)', left: 0, right: 0 }} className="anim-fade">
            <MenuItem icon={<UserPlus size={20} />} label="Adicionar uma conta existente"
              onClick={() => setAccountOpen(false)} bold />
            <MenuItem icon={<LogOut size={20} />} label={`Sair de @${profile.username}`}
              onClick={handleLogout} bold />
          </div>
        )}

        <button
          style={styles.profileMini}
          onClick={() => { setAccountOpen(v => !v); setMoreOpen(false) }}
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <Avatar src={profile.avatarImage} color={profile.avatarColor} initials={profile.avatarInitials} size={40} />
          <div className="profile-meta" style={styles.profileText}>
            <p style={styles.displayName}>
              {profile.displayName} <span style={styles.levelTag}>{current.badge} Nv.{current.level}</span>
            </p>
            <p style={styles.handle}>@{profile.username}</p>
          </div>
          <MoreHorizontal className="profile-meta" size={18} style={{ color: 'var(--text-primary)', flexShrink: 0 }} />
        </button>
      </div>

      {/* Backdrop p/ fechar menus ao clicar fora */}
      {(moreOpen || accountOpen) && (
        <div style={styles.backdrop} onClick={() => { setMoreOpen(false); setAccountOpen(false) }} />
      )}
    </aside>
  )
}

function MenuItem({ icon, label, onClick, bold }) {
  return (
    <button
      style={{ ...styles.menuItem, fontWeight: bold ? 700 : 500 }}
      onClick={onClick}
      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
    >
      {icon}
      <span>{label}</span>
    </button>
  )
}

const moreIconCircle = {
  border: '2px solid currentColor',
  borderRadius: '50%',
  padding: 1,
}

const styles = {
  sidebar: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    color: 'var(--text-primary)',
  },
  logoBtn: {
    width: 52,
    height: 52,
    borderRadius: '50%',
    border: 'none',
    background: 'transparent',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    margin: '4px 0',
    transition: 'background 0.15s',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 7,
    flex: 1,
    marginTop: 4,
  },
  navBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '13px 10px',
    background: 'transparent',
    border: 'none',
    borderRadius: 999,
    color: 'var(--text-primary)',
    cursor: 'pointer',
    fontSize: 20,
    fontFamily: 'var(--font-body)',
    transition: 'background 0.15s',
    alignSelf: 'flex-start',
  },
  iconWrap: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blueDot: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 9,
    height: 9,
    borderRadius: '50%',
    background: 'var(--accent)',
    border: '2px solid #000',
  },
  navLabel: {
    fontSize: 19,
    lineHeight: 1,
    whiteSpace: 'nowrap',
  },
  badge: {
    fontSize: 10,
    fontWeight: 700,
    color: '#fff',
    background: 'var(--accent)',
    borderRadius: 999,
    padding: '2px 7px',
    whiteSpace: 'nowrap',
    marginLeft: -4,
  },
  postarBtn: {
    marginTop: 12,
    width: 215,
    height: 52,
    borderRadius: 999,
    border: 'none',
    background: 'var(--accent)',
    color: '#fff',
    fontSize: 17,
    fontWeight: 800,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 0.15s',
  },
  profileMini: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 12px',
    borderRadius: 999,
    cursor: 'pointer',
    border: 'none',
    background: 'transparent',
    width: '100%',
    transition: 'background 0.15s',
    marginBottom: 4,
  },
  profileText: {
    overflow: 'hidden',
    flex: 1,
    textAlign: 'left',
  },
  displayName: {
    fontWeight: 700,
    fontSize: 15,
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  levelTag: {
    fontWeight: 500,
    fontSize: 12,
    color: 'var(--accent)',
  },
  handle: {
    fontSize: 14,
    color: 'var(--text-secondary)',
  },
  menu: {
    position: 'absolute',
    background: '#000',
    border: '1px solid var(--border)',
    borderRadius: 16,
    boxShadow: '0 0 22px rgba(255,255,255,0.14)',
    overflow: 'hidden',
    zIndex: 50,
    padding: '8px 0',
    minWidth: 260,
  },
  menuItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    width: '100%',
    textAlign: 'left',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-primary)',
    fontSize: 15,
    padding: '13px 16px',
    cursor: 'pointer',
    transition: 'background 0.15s',
    fontFamily: 'var(--font-body)',
  },
  backdrop: {
    position: 'fixed',
    inset: 0,
    zIndex: 40,
  },
}
