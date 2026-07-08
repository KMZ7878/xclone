import React, { useState, useRef } from 'react'
import { CalendarDays, ArrowLeft, Camera, X as XIcon } from 'lucide-react'
import { getLevelData, LEVELS } from '../game/engine'
import { followUser, unfollowUser, isFollowing } from '../game/social'
import { fileToResizedDataUrl } from '../game/image'
import Avatar from './Avatar'
import PostCard from './PostCard'

function fmtNum(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace('.0', '') + 'M'
  if (n >= 1_000)     return (n / 1_000).toFixed(1).replace('.0', '') + 'mil'
  return String(n)
}

export default function Profile({ profile, posts, onProfileUpdate, onDeletePost }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(emptyForm(profile))
  const [tab, setTab] = useState('posts')
  const [listView, setListView] = useState(null) // null | 'followers' | 'following'
  const avatarInputRef = useRef(null)
  const coverInputRef = useRef(null)

  const { current, next, progressPct, xpProgress, xpForNext } = getLevelData(profile.xp)
  const joinDate = new Date(profile.joinedAt).toLocaleDateString('pt-BR', { year: 'numeric', month: 'long' })

  const followingList = profile.followingList || []
  const followersList = profile.followersList || []
  const extraFollowers = Math.max(0, (profile.followers || 0) - followersList.length)

  const startEdit = () => { setForm(emptyForm(profile)); setEditing(true) }
  const cancelEdit = () => setEditing(false)

  const handleSave = () => {
    onProfileUpdate({
      ...profile,
      displayName: form.displayName.trim() || profile.displayName,
      bio: form.bio,
      avatarInitials: (form.displayName.trim() || profile.displayName).slice(0, 2).toUpperCase(),
    })
    setEditing(false)
  }

  // Fotos: trocadas clicando direto no banner/avatar — salvam na hora
  const handleAvatarPick = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    const dataUrl = await fileToResizedDataUrl(file, 400, 400, 0.85)
    onProfileUpdate({ ...profile, avatarImage: dataUrl })
  }

  const handleCoverPick = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    const dataUrl = await fileToResizedDataUrl(file, 1200, 400, 0.82)
    onProfileUpdate({ ...profile, coverImage: dataUrl })
  }

  const removeAvatar = () => onProfileUpdate({ ...profile, avatarImage: null })
  const removeCover = () => onProfileUpdate({ ...profile, coverImage: null })

  // ---------- Sub-página: listas Seguindo / Seguidores ----------
  if (listView) {
    return (
      <Connections
        profile={profile}
        view={listView}
        setView={setListView}
        onBack={() => setListView(null)}
        followersList={followersList}
        followingList={followingList}
        extraFollowers={extraFollowers}
        onProfileUpdate={onProfileUpdate}
      />
    )
  }

  return (
    <div>
      {/* Header sticky */}
      <header className="section-header" style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>{profile.displayName}</h1>
          <p style={styles.headerSub}>{posts.length} post{posts.length !== 1 ? 's' : ''}</p>
        </div>
      </header>

      {/* Inputs ocultos de imagem */}
      <input ref={avatarInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarPick} />
      <input ref={coverInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleCoverPick} />

      {/* Capa (clique para trocar) */}
      <CoverPhoto src={profile.coverImage} onPick={() => coverInputRef.current.click()} onRemove={removeCover} />

      {/* Avatar (clique para trocar) + botão editar */}
      <div style={styles.avatarRow}>
        <AvatarPhoto profile={profile} onPick={() => avatarInputRef.current.click()} onRemove={removeAvatar} />
        <button
          className="btn btn-outline"
          style={{ marginLeft: 'auto', marginTop: 12 }}
          onClick={() => (editing ? cancelEdit() : startEdit())}
        >
          {editing ? 'Cancelar' : 'Editar perfil'}
        </button>
      </div>

      {editing && (
        <div style={styles.editForm} className="anim-fade">
          <input
            style={styles.input}
            value={form.displayName}
            onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))}
            placeholder="Nome de exibição"
            maxLength={50}
          />
          <textarea
            style={{ ...styles.input, resize: 'vertical', minHeight: 70 }}
            value={form.bio}
            onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
            placeholder="Bio"
            maxLength={160}
          />
          <p style={styles.photoHint}>
            <Camera size={14} /> Dica: clique no banner ou na foto de perfil para trocar as imagens.
          </p>
          <button className="btn btn-primary" onClick={handleSave} style={{ alignSelf: 'flex-start' }}>
            Salvar
          </button>
        </div>
      )}

      {/* Infos */}
      <div style={styles.info}>
        <h2 style={styles.displayName}>{profile.displayName}</h2>
        <p style={styles.handle}>@{profile.username}</p>
        {profile.bio && <p style={styles.bio}>{profile.bio}</p>}
        <p style={styles.joined}>
          <CalendarDays size={16} /> Entrou em {joinDate}
        </p>
        <div style={styles.followRow}>
          <button className="link-hover" style={styles.followStat} onClick={() => setListView('following')}>
            <strong>{fmtNum(followingList.length)}</strong> <span style={styles.dim}>Seguindo</span>
          </button>
          <button className="link-hover" style={styles.followStat} onClick={() => setListView('followers')}>
            <strong>{fmtNum(profile.followers)}</strong> <span style={styles.dim}>Seguidores</span>
          </button>
        </div>
      </div>

      {/* Card de nível */}
      <div style={styles.levelCard}>
        <div style={styles.levelTop}>
          <span style={styles.badge}>{current.badge}</span>
          <div style={{ flex: 1 }}>
            <p style={styles.levelTitle}>{current.name} — Nível {current.level}</p>
            <p style={styles.levelSub}>{fmtNum(profile.xp)} XP total</p>
          </div>
          {next && (
            <div style={{ textAlign: 'right' }}>
              <p style={styles.dim}>Próximo: {next.badge} {next.name}</p>
              <p style={{ color: 'var(--accent)', fontSize: 13, fontFamily: 'var(--font-mono)' }}>
                {xpProgress}/{xpForNext} XP
              </p>
            </div>
          )}
        </div>
        <div style={styles.progressBg}>
          <div style={{ ...styles.progressFill, width: `${progressPct}%` }} />
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.profileTabs}>
        <ProfileTab label="Posts"   active={tab === 'posts'}   onClick={() => setTab('posts')} />
        <ProfileTab label="Roadmap" active={tab === 'roadmap'} onClick={() => setTab('roadmap')} />
      </div>

      {/* Conteúdo das tabs */}
      {tab === 'posts' ? (
        posts.length === 0 ? (
          <div style={styles.emptyPosts}>
            <p style={{ fontWeight: 800, fontSize: 20, color: 'var(--text-primary)' }}>Você ainda não postou</p>
            <p style={{ marginTop: 6 }}>Quando postar, seus posts aparecem aqui.</p>
          </div>
        ) : (
          posts.map(post => (
            <PostCard key={post.id} post={post} profile={profile} onDelete={onDeletePost} />
          ))
        )
      ) : (
        <div style={styles.roadmap}>
          {LEVELS.map(lv => {
            const done = profile.xp >= lv.xpRequired
            const isNow = lv.level === current.level
            return (
              <div key={lv.level} style={{
                ...styles.lvlRow,
                ...(isNow ? styles.lvlRowActive : {}),
                ...(done && !isNow ? styles.lvlRowDone : {}),
              }}>
                <span style={styles.lvlBadge}>{lv.badge}</span>
                <div style={{ flex: 1 }}>
                  <span style={{ fontWeight: isNow ? 800 : 600, color: 'var(--text-primary)' }}>{lv.name}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: 13 }}> · Nv.{lv.level}</span>
                </div>
                <div style={{ textAlign: 'right', fontSize: 12, color: 'var(--text-secondary)' }}>
                  <div>Viral: {Math.round(lv.viralChance * 100)}%</div>
                  <div>Máx. seg: {fmtNum(lv.maxFollowers)}</div>
                </div>
                {done && <span style={styles.doneCheck}>✓</span>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function emptyForm(profile) {
  return {
    displayName: profile.displayName,
    bio: profile.bio,
  }
}

// Banner clicável — passa o mouse e aparece a câmera; clicar troca a imagem
function CoverPhoto({ src, onPick, onRemove }) {
  const [hover, setHover] = useState(false)
  return (
    <div
      style={{
        ...styles.cover,
        cursor: 'pointer',
        ...(src ? { backgroundImage: `url(${src})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}),
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onPick}
      role="button"
      title="Alterar foto de capa"
    >
      <div style={{ ...styles.photoOverlay, opacity: hover ? 1 : 0 }}>
        <span style={styles.photoIconBtn}><Camera size={22} color="#fff" /></span>
        {src && (
          <span
            style={styles.photoIconBtn}
            onClick={(e) => { e.stopPropagation(); onRemove() }}
            title="Remover capa"
          >
            <XIcon size={22} color="#fff" />
          </span>
        )}
      </div>
    </div>
  )
}

// Avatar clicável — mesma ideia do banner
function AvatarPhoto({ profile, onPick, onRemove }) {
  const [hover, setHover] = useState(false)
  return (
    <div
      style={styles.avatarWrap}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onPick}
      role="button"
      title="Alterar foto do perfil"
    >
      <Avatar
        src={profile.avatarImage}
        color={profile.avatarColor}
        initials={profile.avatarInitials}
        size={120}
        fontSize={42}
        style={{ border: '4px solid #000' }}
      />
      <div style={{ ...styles.avatarOverlay, opacity: hover ? 1 : 0 }}>
        <Camera size={26} color="#fff" />
      </div>
      {profile.avatarImage && hover && (
        <button
          style={styles.avatarRemove}
          onClick={(e) => { e.stopPropagation(); onRemove() }}
          title="Remover foto"
        >
          <XIcon size={14} />
        </button>
      )}
    </div>
  )
}

// ============================================================
//  Sub-página de conexões (Seguindo / Seguidores)
// ============================================================
function Connections({ profile, view, setView, onBack, followersList, followingList, extraFollowers, onProfileUpdate }) {
  const handleFollow = (user) => onProfileUpdate(followUser(profile, user))
  const handleUnfollow = (handle) => onProfileUpdate(unfollowUser(profile, handle))

  return (
    <div>
      <header className="section-header" style={styles.connHeader}>
        <button style={styles.backBtn} onClick={onBack} aria-label="Voltar"
          onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 style={styles.headerTitle}>{profile.displayName}</h1>
          <p style={styles.headerSub}>@{profile.username}</p>
        </div>
      </header>

      {/* Tabs */}
      <div style={styles.profileTabs}>
        <ProfileTab label="Seguindo"   active={view === 'following'} onClick={() => setView('following')} />
        <ProfileTab label="Seguidores" active={view === 'followers'} onClick={() => setView('followers')} />
      </div>

      {view === 'following' ? (
        followingList.length === 0 ? (
          <Empty title="Você ainda não segue ninguém" text="Use o card “Quem seguir” para começar a seguir pessoas." />
        ) : (
          followingList.map(u => (
            <ConnectionRow key={u.id || u.handle} user={u}
              action={<UnfollowButton onClick={() => handleUnfollow(u.handle)} />} />
          ))
        )
      ) : (
        followersList.length === 0 ? (
          <Empty title="Ainda sem seguidores" text="Poste e interaja para conquistar seus primeiros seguidores." />
        ) : (
          <>
            {followersList.map(u => (
              <ConnectionRow key={u.id || u.handle} user={u}
                action={
                  isFollowing(profile, u.handle)
                    ? <UnfollowButton onClick={() => handleUnfollow(u.handle)} />
                    : <button className="btn btn-white" style={styles.connBtn} onClick={() => handleFollow(u)}>Seguir de volta</button>
                } />
            ))}
            {extraFollowers > 0 && (
              <p style={styles.extraNote}>+ {fmtNum(extraFollowers)} outros seguidores</p>
            )}
          </>
        )
      )}
    </div>
  )
}

function ConnectionRow({ user, action }) {
  return (
    <div style={styles.connRow} className="hover-row">
      <Avatar
        src={user.avatarImage}
        color={user.avatarColor}
        initials={user.name.slice(0, 2).toUpperCase()}
        size={48}
        fontSize={16}
      />
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={styles.connName}>{user.name}</p>
        <p style={styles.connHandle}>@{user.handle}</p>
      </div>
      {action}
    </div>
  )
}

function UnfollowButton({ onClick }) {
  const [hover, setHover] = useState(false)
  return (
    <button
      className="btn btn-outline"
      style={{ ...styles.connBtn, ...(hover ? styles.unfollowHover : {}) }}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {hover ? 'Deixar de seguir' : 'Seguindo'}
    </button>
  )
}

function Empty({ title, text }) {
  return (
    <div style={styles.emptyPosts}>
      <p style={{ fontWeight: 800, fontSize: 20, color: 'var(--text-primary)' }}>{title}</p>
      <p style={{ marginTop: 6 }}>{text}</p>
    </div>
  )
}

function ProfileTab({ label, active, onClick }) {
  return (
    <button style={styles.profileTab} className="hover-row" onClick={onClick}>
      <span style={{ fontSize: 15, fontWeight: active ? 700 : 500, color: active ? 'var(--text-primary)' : 'var(--text-secondary)', padding: '16px 0' }}>
        {label}
      </span>
      {active && <span style={styles.tabUnderline} />}
    </button>
  )
}

const styles = {
  header: { display: 'flex', alignItems: 'center', padding: '6px 16px', minHeight: 53 },
  headerTitle: { fontSize: 19, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.2 },
  headerSub: { fontSize: 13, color: 'var(--text-secondary)' },
  connHeader: { display: 'flex', alignItems: 'center', gap: 16, padding: '6px 16px', minHeight: 53 },
  backBtn: {
    background: 'transparent', border: 'none', cursor: 'pointer',
    color: 'var(--text-primary)', width: 36, height: 36, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.15s', flexShrink: 0,
  },
  cover: {
    position: 'relative',
    height: 180,
    background: 'linear-gradient(135deg, #1d9bf0 0%, #8b5cf6 100%)',
  },
  photoOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(0,0,0,0.35)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    transition: 'opacity 0.15s',
  },
  photoIconBtn: {
    width: 44, height: 44,
    borderRadius: '50%',
    background: 'rgba(0,0,0,0.6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer',
  },
  avatarRow: {
    display: 'flex',
    alignItems: 'flex-start',
    padding: '0 16px',
    marginTop: -42,
    // A capa tem position:relative; sem isto ela é pintada por cima do
    // botão "Editar perfil" (que é estático) e o esconde. Elevamos a linha
    // inteira acima da capa para o avatar E o botão ficarem visíveis.
    position: 'relative',
    zIndex: 2,
  },
  avatarWrap: {
    position: 'relative',
    width: 120,
    height: 120,
    borderRadius: '50%',
    cursor: 'pointer',
    flexShrink: 0,
  },
  avatarOverlay: {
    position: 'absolute',
    inset: 4,
    borderRadius: '50%',
    background: 'rgba(0,0,0,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'opacity 0.15s',
    pointerEvents: 'none',
  },
  avatarRemove: {
    position: 'absolute',
    top: 4, right: 4,
    width: 28, height: 28,
    borderRadius: '50%',
    background: 'rgba(0,0,0,0.75)',
    border: '1px solid var(--border)',
    color: '#fff',
    cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  editForm: {
    display: 'flex', flexDirection: 'column', gap: 10,
    margin: '12px 16px 0',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 16,
    padding: 16,
  },
  input: { width: '100%', padding: '10px 12px', fontSize: 15, borderRadius: 8 },
  photoHint: {
    display: 'flex', alignItems: 'center', gap: 6,
    fontSize: 13, color: 'var(--text-secondary)',
  },
  info: {
    padding: '12px 16px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  displayName: { fontSize: 21, fontWeight: 800, color: 'var(--text-primary)' },
  handle: { color: 'var(--text-secondary)', fontSize: 15 },
  bio: { fontSize: 15, lineHeight: 1.5, color: 'var(--text-primary)', marginTop: 8 },
  joined: {
    display: 'flex', alignItems: 'center', gap: 5,
    color: 'var(--text-secondary)', fontSize: 15, marginTop: 8,
  },
  followRow: { display: 'flex', gap: 20, marginTop: 8, fontSize: 15, color: 'var(--text-primary)' },
  followStat: {
    background: 'transparent', border: 'none', cursor: 'pointer',
    color: 'var(--text-primary)', fontSize: 15, padding: 0,
  },
  dim: { color: 'var(--text-secondary)', fontSize: 13 },
  levelCard: {
    margin: '16px 16px 0',
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 16,
    padding: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  levelTop: { display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  badge: { fontSize: 34, lineHeight: 1 },
  levelTitle: { fontWeight: 800, fontSize: 16, color: 'var(--text-primary)' },
  levelSub: { color: 'var(--text-secondary)', fontSize: 13 },
  progressBg: { height: 8, background: '#2f3336', borderRadius: 999, overflow: 'hidden' },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, var(--accent), #8b5cf6)',
    borderRadius: 999,
    transition: 'width 0.6s cubic-bezier(.34,1.56,.64,1)',
  },
  profileTabs: {
    display: 'flex',
    borderBottom: '1px solid var(--border)',
    marginTop: 16,
  },
  profileTab: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    width: 56,
    height: 4,
    borderRadius: 999,
    background: 'var(--accent)',
  },
  emptyPosts: { textAlign: 'center', padding: '48px 32px', color: 'var(--text-secondary)' },
  connRow: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '12px 16px',
    borderBottom: '1px solid var(--border)',
  },
  connName: {
    fontWeight: 700, fontSize: 15, color: 'var(--text-primary)',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  connHandle: { fontSize: 14, color: 'var(--text-secondary)' },
  connBtn: { padding: '6px 16px', fontSize: 14, flexShrink: 0, minWidth: 96, justifyContent: 'center' },
  unfollowHover: { color: 'var(--red)', borderColor: 'rgba(244,33,46,0.4)', background: 'rgba(244,33,46,0.1)' },
  extraNote: { textAlign: 'center', color: 'var(--text-secondary)', fontSize: 14, padding: '16px' },
  roadmap: { display: 'flex', flexDirection: 'column', padding: 12, gap: 6 },
  lvlRow: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '12px 14px', borderRadius: 12,
    border: '1px solid transparent', opacity: 0.55,
  },
  lvlRowDone: { opacity: 1, background: 'rgba(0,186,124,0.06)' },
  lvlRowActive: { opacity: 1, border: '1px solid var(--accent)', background: 'var(--accent-glow)' },
  lvlBadge: { fontSize: 22 },
  doneCheck: { color: 'var(--green)', fontWeight: 700, fontSize: 16 },
}
