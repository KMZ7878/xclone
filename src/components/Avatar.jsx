import React from 'react'

// Avatar reutilizável: mostra a foto (src) se houver, senão as iniciais
// sobre a cor de fundo. Aceita override de estilo (ex.: borda do perfil).
export default function Avatar({ src, color, initials, size = 40, fontSize, style }) {
  const dim = { width: size, height: size }

  if (src) {
    return (
      <img
        src={src}
        alt=""
        style={{
          ...dim,
          borderRadius: '50%',
          objectFit: 'cover',
          flexShrink: 0,
          display: 'block',
          ...style,
        }}
      />
    )
  }

  return (
    <div
      style={{
        ...dim,
        borderRadius: '50%',
        background: color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: fontSize ?? Math.round(size * 0.38),
        color: '#fff',
        flexShrink: 0,
        overflow: 'hidden',
        ...style,
      }}
    >
      {initials}
    </div>
  )
}
