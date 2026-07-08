import React, { useState } from 'react'
import { formatDistanceToNowStrict } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  MessageCircle, Repeat2, Heart, BarChart3, Bookmark, Share, MoreHorizontal, Trash2, Sparkles,
} from 'lucide-react'
import Avatar from './Avatar'

function formatNum(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace('.0', '') + 'M'
  if (n >= 1_000)     return (n / 1_000).toFixed(1).replace('.0', '') + 'mil'
  return String(n)
}

export default function PostCard({ post, profile, onDelete }) {
  const [showComments, setShowComments] = useState(false)
  const [liked, setLiked] = useState(false)
  const [retweeted, setRetweeted] = useState(false)
  const [bookmarked, setBookmarked] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  const timeAgo = formatDistanceToNowStrict(new Date(post.createdAt), { locale: ptBR })
    .replace(' segundos', 's').replace(' segundo', 's')
    .replace(' minutos', 'min').replace(' minuto', 'min')
    .replace(' horas', 'h').replace(' hora', 'h')
    .replace(' dias', 'd').replace(' dia', 'd')
    .replace(' meses', 'mes').replace(' mês', 'mes')
    .replace(' anos', 'a').replace(' ano', 'a')

  const baseLikes = post.interactions?.likes || 0
  const baseRetweets = post.interactions?.retweets || 0
  const likes = baseLikes + (liked ? 1 : 0)
  const retweets = baseRetweets + (retweeted ? 1 : 0)
  const comments = post.interactions?.comments || 0
  const views = Math.max(likes * 12, baseLikes * 10 + 7) // "visualizações" estimadas

  return (
    <article
      style={{ ...styles.card, ...(post.viral ? styles.viralCard : {}) }}
      className="anim-fade"
    >
      {post.viral && (
        <div style={styles.viralTag}>
          <Sparkles size={13} /> Post viral
        </div>
      )}

      <div style={styles.body}>
        {/* Avatar */}
        <Avatar
          src={profile.avatarImage}
          color={profile.avatarColor}
          initials={profile.avatarInitials}
          size={40}
        />

        {/* Conteúdo */}
        <div style={styles.main}>
          {/* Header */}
          <div style={styles.header}>
            <span style={styles.displayName}>{profile.displayName}</span>
            <span style={styles.handle}>@{profile.username}</span>
            <span style={styles.dot}>·</span>
            <span style={styles.time}>{timeAgo}</span>
            {onDelete && (
              <div style={{ marginLeft: 'auto', position: 'relative' }}>
                <button
                  style={styles.moreBtn}
                  onClick={() => setMenuOpen(v => !v)}
                  onMouseEnter={e => (e.currentTarget.style.background = 'rgba(29,155,240,0.1)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                >
                  <MoreHorizontal size={18} />
                </button>
                {menuOpen && (
                  <div style={styles.menu} className="anim-fade">
                    <button
                      style={styles.menuItem}
                      onClick={() => { onDelete(post.id); setMenuOpen(false) }}
                    >
                      <Trash2 size={17} /> Excluir post
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Texto */}
          {post.text && <p style={styles.text}>{post.text}</p>}

          {/* Imagem */}
          {post.image && <img src={post.image} alt="post" style={styles.image} />}

          {/* XP badge */}
          {post.xpGained > 0 && (
            <span style={styles.xpBadge}>⚡ +{post.xpGained} XP</span>
          )}

          {/* Barra de ações */}
          <div style={styles.actions}>
            <ActionBtn
              icon={<MessageCircle size={18} />}
              count={comments}
              color="var(--reply)"
              active={showComments}
              onClick={() => setShowComments(v => !v)}
            />
            <ActionBtn
              icon={<Repeat2 size={19} />}
              count={retweets}
              color="var(--retweet)"
              active={retweeted}
              onClick={() => setRetweeted(v => !v)}
            />
            <ActionBtn
              icon={<Heart size={18} fill={liked ? 'var(--like)' : 'none'} />}
              count={likes}
              color="var(--like)"
              active={liked}
              onClick={() => setLiked(v => !v)}
            />
            <ActionBtn
              icon={<BarChart3 size={18} />}
              count={views}
              color="var(--reply)"
            />
            <div style={styles.rightActions}>
              <ActionBtn
                icon={<Bookmark size={18} fill={bookmarked ? 'var(--reply)' : 'none'} />}
                color="var(--reply)"
                active={bookmarked}
                onClick={() => setBookmarked(v => !v)}
              />
              <ActionBtn icon={<Share size={18} />} color="var(--reply)" />
            </div>
          </div>

          {/* Comentários */}
          {showComments && (
            <div style={styles.commentsSection}>
              {post.comments && post.comments.length > 0 ? (
                post.comments.map(c => <CommentItem key={c.id} comment={c} />)
              ) : (
                <p style={styles.noComments}>Nenhum comentário ainda.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

function ActionBtn({ icon, count, color, active, onClick }) {
  const [hover, setHover] = useState(false)
  const tint = (active || hover) ? color : 'var(--text-secondary)'
  return (
    <button
      style={styles.actionBtn}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <span style={{
        ...styles.actionIconWrap,
        background: hover ? `color-mix(in srgb, ${color} 12%, transparent)` : 'transparent',
        color: tint,
      }}>
        {icon}
      </span>
      {count !== undefined && (
        <span style={{ ...styles.actionCount, color: tint }}>{count > 0 ? formatNum(count) : ''}</span>
      )}
    </button>
  )
}

function CommentItem({ comment }) {
  const m = comment.minutesAgo
  const timeStr = m < 60 ? `${m}min` : m < 1440 ? `${Math.floor(m / 60)}h` : `${Math.floor(m / 1440)}d`
  return (
    <div style={styles.comment}>
      <Avatar
        src={comment.user.avatarImage}
        color={comment.user.avatarColor}
        initials={comment.user.name.slice(0, 2).toUpperCase()}
        size={34}
        fontSize={12}
      />
      <div style={styles.commentBody}>
        <div style={styles.commentHeader}>
          <span style={styles.commentName}>{comment.user.name}</span>
          <span style={styles.commentHandle}>@{comment.user.handle}</span>
          <span style={styles.commentDot}>·</span>
          <span style={styles.commentHandle}>{timeStr}</span>
        </div>
        <p style={styles.commentText}>{comment.text}</p>
        {comment.likes > 0 && (
          <span style={styles.commentLike}><Heart size={13} /> {comment.likes}</span>
        )}
      </div>
    </div>
  )
}

const styles = {
  card: {
    borderBottom: '1px solid var(--border)',
    padding: '12px 16px 4px',
    transition: 'background 0.15s',
    position: 'relative',
    cursor: 'pointer',
  },
  viralCard: {
    animation: 'viralGlow 2.5s ease-in-out 2',
  },
  viralTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 5,
    color: 'var(--viral-color)',
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 6,
    marginLeft: 52,
  },
  body: { display: 'flex', gap: 12 },
  avatar: {
    width: 40, height: 40,
    borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 15, color: '#fff',
    flexShrink: 0,
  },
  main: { flex: 1, minWidth: 0 },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    fontSize: 15,
  },
  displayName: {
    fontWeight: 700,
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: 200,
  },
  handle: { color: 'var(--text-secondary)' },
  dot: { color: 'var(--text-secondary)' },
  time: { color: 'var(--text-secondary)' },
  moreBtn: {
    background: 'transparent', border: 'none', cursor: 'pointer',
    color: 'var(--text-secondary)', width: 30, height: 30, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.15s, color 0.15s',
  },
  menu: {
    position: 'absolute',
    top: 32, right: 0,
    background: '#000',
    border: '1px solid var(--border)',
    borderRadius: 14,
    boxShadow: '0 0 18px rgba(255,255,255,0.12)',
    zIndex: 30,
    overflow: 'hidden',
    minWidth: 160,
  },
  menuItem: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: 'transparent', border: 'none',
    color: 'var(--red)', fontWeight: 700, fontSize: 14,
    padding: '12px 16px', cursor: 'pointer', width: '100%', textAlign: 'left',
  },
  text: {
    fontSize: 15,
    lineHeight: 1.45,
    color: 'var(--text-primary)',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    marginTop: 2,
  },
  image: {
    width: '100%',
    maxHeight: 510,
    objectFit: 'cover',
    borderRadius: 16,
    border: '1px solid var(--border)',
    marginTop: 12,
  },
  xpBadge: {
    display: 'inline-block',
    marginTop: 10,
    background: 'rgba(0,186,124,0.12)',
    color: 'var(--green)',
    fontSize: 12,
    fontWeight: 700,
    padding: '2px 10px',
    borderRadius: 999,
    fontFamily: 'var(--font-mono)',
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 425,
    marginTop: 8,
  },
  rightActions: { display: 'flex', gap: 0 },
  actionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 2,
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    fontSize: 13,
  },
  actionIconWrap: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 34, height: 34,
    borderRadius: '50%',
    transition: 'background 0.15s, color 0.15s',
  },
  actionCount: {
    fontSize: 13,
    minWidth: 14,
    textAlign: 'left',
    transition: 'color 0.15s',
  },
  commentsSection: {
    marginTop: 8,
    borderTop: '1px solid var(--border)',
    paddingTop: 12,
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  noComments: { color: 'var(--text-secondary)', fontSize: 14, textAlign: 'center', padding: '4px 0' },
  comment: { display: 'flex', gap: 10 },
  commentAvatar: {
    width: 34, height: 34,
    borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 12, color: '#fff',
    flexShrink: 0,
  },
  commentBody: { flex: 1, minWidth: 0 },
  commentHeader: { display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  commentName: { fontWeight: 700, fontSize: 14, color: 'var(--text-primary)' },
  commentHandle: { color: 'var(--text-secondary)', fontSize: 14 },
  commentDot: { color: 'var(--text-secondary)' },
  commentText: { fontSize: 14, lineHeight: 1.45, color: 'var(--text-primary)', marginTop: 1 },
  commentLike: {
    display: 'inline-flex', alignItems: 'center', gap: 4,
    color: 'var(--text-secondary)', fontSize: 12, marginTop: 5,
  },
}
