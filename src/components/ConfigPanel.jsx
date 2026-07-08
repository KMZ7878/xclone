import React, { useState } from 'react'
import {
  RANDOM_USERS, RANDOM_COMMENTS, MANUAL_USERS, MANUAL_USER_CHANCE, FEMALE_RATIO,
} from '../data/comments'
import Avatar from './Avatar'

// ============================================================
//  Helpers: texto escrevível  <->  arrays  <->  código JS
// ============================================================

// Uma entrada por linha (ignora linhas em branco / espaços).
const linesToArr = (text) =>
  text.split('\n').map(s => s.trim()).filter(Boolean)
const arrToLines = (arr) => (arr || []).join('\n')

// Gera um array literal JS multilinha (ou "[]" se vazio).
// pad = indentação da CHAVE que recebe o array (os itens ganham +2 espaços).
function jsArr(items, pad = '  ') {
  if (!items || items.length === 0) return '[]'
  const inner = items.map(s => `${pad}  ${JSON.stringify(s)},`).join('\n')
  return `[\n${inner}\n${pad}]`
}

// % inteiro (0..100) -> número 0..1 limpo (ex.: 12 -> 0.12)
const pctToRatio = (pct) => Number((Math.min(100, Math.max(0, pct)) / 100).toFixed(2))

// ---- Geradores de código (prontos pra colar em src/data/comments.js) ----
function genRandomCode(m, f, femalePct) {
  return `export const RANDOM_USERS = {
  M: {
    names: ${jsArr(m.names, '    ')},
    photos: ${jsArr(m.photos, '    ')},   // URLs/data-URLs de fotos M (opcional)
    colors: ${jsArr(m.colors, '    ')},
  },
  F: {
    names: ${jsArr(f.names, '    ')},
    photos: ${jsArr(f.photos, '    ')},   // fotos F (opcional)
    colors: ${jsArr(f.colors, '    ')},
  },
}

// Chance (0..1) de o usuário sorteado ser do gênero F
export const FEMALE_RATIO = ${pctToRatio(femalePct)}`
}

function genManualCode(manuals, chancePct) {
  const body = manuals.length === 0
    ? '  // Vazio por padrão. Crie os seus acima.'
    : manuals.map(m => {
        const img = m.avatarImage ? JSON.stringify(m.avatarImage) : 'null'
        return `  {
    name: ${JSON.stringify(m.name)},
    handle: ${JSON.stringify(m.handle)},
    gender: ${JSON.stringify(m.gender || 'M')},   // "M" ou "F"
    avatarColor: ${JSON.stringify(m.avatarColor || '#1d9bf0')},
    avatarImage: ${img},   // cole a URL/data-URL da foto, ou deixe null
    comments: ${jsArr(m.comments, '    ')},
  },`
      }).join('\n')

  return `export const MANUAL_USERS = [
${body}
]

// Chance (0..1) de um comentário vir de um usuário MANUAL (quão raro)
export const MANUAL_USER_CHANCE = ${pctToRatio(chancePct)}`
}

export default function ConfigPanel() {
  const [activeSection, setActiveSection] = useState('users')

  // ----- estado editável (semeado com o que está em comments.js) -----
  const [mUser, setMUser] = useState(() => ({
    names: [...RANDOM_USERS.M.names],
    photos: [...RANDOM_USERS.M.photos],
    colors: [...RANDOM_USERS.M.colors],
  }))
  const [fUser, setFUser] = useState(() => ({
    names: [...RANDOM_USERS.F.names],
    photos: [...RANDOM_USERS.F.photos],
    colors: [...RANDOM_USERS.F.colors],
  }))
  const [femalePct, setFemalePct] = useState(Math.round(FEMALE_RATIO * 100))

  const [manuals, setManuals] = useState(() =>
    MANUAL_USERS.map(m => ({
      name: m.name || '',
      handle: m.handle || '',
      gender: m.gender || 'M',
      avatarColor: m.avatarColor || '#ff5722',
      avatarImage: m.avatarImage || '',
      comments: [...(m.comments || [])],
    }))
  )
  const [chancePct, setChancePct] = useState(Math.round(MANUAL_USER_CHANCE * 100))

  const addManual = () => setManuals(list => [...list, {
    name: '', handle: '', gender: 'M', avatarColor: '#ff5722', avatarImage: '', comments: [],
  }])
  const updateManual = (i, patch) =>
    setManuals(list => list.map((m, idx) => (idx === i ? { ...m, ...patch } : m)))
  const removeManual = (i) => setManuals(list => list.filter((_, idx) => idx !== i))

  const sections = [
    { id: 'users',    label: '👥 Usuários' },
    { id: 'comments', label: '💬 Comentários' },
    { id: 'guide',    label: '📖 Como editar' },
  ]

  return (
    <div>
      <header className="section-header" style={styles.pageHeader}>
        <h1 style={styles.pageTitle}>Configurar BD</h1>
      </header>
    <div style={styles.container}>
      <p style={styles.subtitle}>
        Existem <strong>2 tipos de usuários</strong> que interagem com seus posts. Edite nos campos
        abaixo e <strong>copie o código gerado</strong> para colar em{' '}
        <code style={styles.code}>src/data/comments.js</code>.
      </p>

      {/* Section tabs */}
      <div style={styles.tabs}>
        {sections.map(s => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            style={{
              ...styles.tab,
              ...(activeSection === s.id ? styles.tabActive : {}),
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* ====================== Users section ====================== */}
      {activeSection === 'users' && (
        <div className="anim-fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* TIPO 1 — Aleatórios */}
          <div style={styles.typeRow}>
            <span style={{ ...styles.typeBadge, background: 'var(--accent)' }}>Tipo 1</span>
            <span style={styles.typeTitle}>Aleatórios (por gênero)</span>
          </div>
          <p style={styles.sectionDesc}>
            Nome, foto e comentário são <strong>sorteados</strong>, sempre coerentes com o gênero — um nome
            masculino nunca recebe foto/comentário feminino (e vice-versa).
          </p>

          {/* Proporção M / F */}
          <div style={styles.rangeCard}>
            <div style={styles.rangeHead}>
              <span style={styles.rangeLabel}>Proporção de gênero (chance de sortear F)</span>
              <span style={styles.rangeValue}>
                {100 - femalePct}% M · {femalePct}% F
              </span>
            </div>
            <div style={styles.rangeRow}>
              <input
                type="range" min={0} max={100} step={1}
                value={femalePct}
                onChange={e => setFemalePct(Number(e.target.value))}
                style={styles.range}
              />
              <input
                type="number" min={0} max={100}
                value={femalePct}
                onChange={e => setFemalePct(Number(e.target.value))}
                style={styles.numInput}
              />
              <span style={styles.unit}>% F</span>
            </div>
          </div>

          {/* Pools editáveis M / F */}
          <div style={styles.genderGrid}>
            <GenderEditor label="Masculino" tag="M" color="#1d9bf0" data={mUser} onChange={setMUser} />
            <GenderEditor label="Feminino"  tag="F" color="#f91880" data={fUser} onChange={setFUser} />
          </div>

          <CodeBlock
            title={<>Código gerado — cole em <strong>src/data/comments.js</strong>:</>}
            code={genRandomCode(mUser, fUser, femalePct)}
          />

          {/* TIPO 2 — Manuais */}
          <div style={{ ...styles.typeRow, marginTop: 8 }}>
            <span style={{ ...styles.typeBadge, background: 'var(--gold)', color: '#000' }}>Tipo 2 · raro</span>
            <span style={styles.typeTitle}>Manuais (você cria tudo)</span>
          </div>
          <p style={styles.sectionDesc}>
            Você define nome, @, gênero, foto e a <strong>lista exata de comentários</strong> de cada um.
            Eles aparecem <strong>raramente</strong> — ajuste o quão raro abaixo.
          </p>

          {/* Raridade (MANUAL_USER_CHANCE) */}
          <div style={styles.rangeCard}>
            <div style={styles.rangeHead}>
              <span style={styles.rangeLabel}>Raridade — chance de um comentário vir de um manual</span>
              <span style={styles.rangeValue}>~{chancePct}%</span>
            </div>
            <div style={styles.rangeRow}>
              <input
                type="range" min={0} max={100} step={1}
                value={chancePct}
                onChange={e => setChancePct(Number(e.target.value))}
                style={styles.range}
              />
              <input
                type="number" min={0} max={100}
                value={chancePct}
                onChange={e => setChancePct(Number(e.target.value))}
                style={styles.numInput}
              />
              <span style={styles.unit}>%</span>
            </div>
          </div>

          {/* Lista editável de manuais */}
          {manuals.length === 0 && (
            <p style={styles.emptyNote}>
              Nenhum usuário manual ainda. Clique em <strong>“+ Adicionar manual”</strong> para criar um.
            </p>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {manuals.map((m, i) => (
              <ManualEditor
                key={i}
                index={i}
                data={m}
                onChange={(patch) => updateManual(i, patch)}
                onRemove={() => removeManual(i)}
              />
            ))}
          </div>
          <button className="btn btn-outline" style={styles.addBtn} onClick={addManual}>
            + Adicionar manual
          </button>

          <CodeBlock
            title={<>Código gerado — cole em <strong>src/data/comments.js</strong>:</>}
            code={genManualCode(manuals, chancePct)}
          />
        </div>
      )}

      {/* ==================== Comments section ==================== */}
      {activeSection === 'comments' && (
        <div className="anim-fade">
          <p style={styles.sectionDesc}>
            Comentários dos <strong>aleatórios</strong>. Os <strong>neutros</strong> servem p/ qualquer gênero
            (peso maior); <strong>M</strong> e <strong>F</strong> têm concordância de gênero. Usuários manuais
            usam seus próprios comentários.
          </p>
          {Object.entries(RANDOM_COMMENTS).map(([category, list]) => (
            <div key={category} style={styles.categoryBlock}>
              <div style={styles.categoryHeader}>
                <span style={styles.categoryName}>{categoryLabel(category)}</span>
                <span style={styles.categoryCount}>{list.length} comentários</span>
              </div>
              <div style={styles.commentList}>
                {list.slice(0, 4).map((c, i) => (
                  <div key={i} style={styles.commentChip}>{c}</div>
                ))}
                {list.length > 4 && (
                  <div style={styles.commentChip}>+{list.length - 4} mais...</div>
                )}
              </div>
            </div>
          ))}
          <div style={styles.codeBlock}>
            <p style={styles.codeTitle}>Editar em <strong>src/data/comments.js</strong>:</p>
            <pre style={styles.pre}>{`export const RANDOM_COMMENTS = {
  neutral: ["Que post incrível! 🔥", ...],   // qualquer gênero
  M:       ["Fiquei chocado, mano.", ...],   // soa masculino
  F:       ["Fiquei chocada, mana.", ...],   // soa feminino
  viral_only: ["Esse post MUDOU meu dia.", ...],
}`}</pre>
          </div>
        </div>
      )}

      {/* ===================== Guide section ===================== */}
      {activeSection === 'guide' && (
        <div className="anim-fade" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <GuideCard
            icon="⚡"
            title="Progressão e Níveis"
            file="src/game/engine.js"
            desc="Edite o array LEVELS para mudar XP necessário, máximo de seguidores, chance de viral e badge de cada nível."
            code={`export const LEVELS = [
  { level: 1, name: "Nobody",    xpRequired: 0,
    maxFollowers: 12,  viralChance: 0.02, badge: "🪨" },
  // ...adicione mais níveis
]`}
          />
          <GuideCard
            icon="🎲"
            title="Ranges de Interações"
            file="src/game/engine.js"
            desc="Edite likesRange dentro de generateInteractions() para mudar quantos likes cada nível recebe."
            code={`const likesRange = {
  1: [0, 4],    // nível 1: 0 a 4 likes
  2: [2, 18],
  // ...
}[lvl]`}
          />
          <GuideCard
            icon="🔁"
            title="Raridade dos manuais"
            file="src/data/comments.js"
            desc="MANUAL_USER_CHANCE controla quão raro um usuário manual aparece nos comentários e seguidores. Também dá pra ajustar pelo slider na aba Usuários. 0.12 = 12%."
            code={`export const MANUAL_USER_CHANCE = 0.12`}
          />
          <GuideCard
            icon="💾"
            title="Resetar o jogo"
            file="Console do navegador"
            desc="Para resetar todos os dados e começar do zero, abra o console (F12) e execute:"
            code={`localStorage.clear()
location.reload()`}
          />
        </div>
      )}
    </div>
    </div>
  )
}

// ============================================================
//  Bloco de código gerado + botão Copiar
// ============================================================
function CodeBlock({ title, code }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    const done = () => { setCopied(true); setTimeout(() => setCopied(false), 1600) }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).then(done).catch(done)
    } else {
      done()
    }
  }
  return (
    <div style={styles.codeBlock}>
      <div style={styles.codeBlockHead}>
        <p style={styles.codeTitle}>{title}</p>
        <button
          className="btn btn-outline"
          style={{ ...styles.copyBtn, ...(copied ? styles.copyBtnDone : {}) }}
          onClick={copy}
        >
          {copied ? '✓ Copiado' : 'Copiar'}
        </button>
      </div>
      <pre style={styles.pre}>{code}</pre>
    </div>
  )
}

// ============================================================
//  Editor de pool aleatório (por gênero)
// ============================================================
function GenderEditor({ label, tag, color, data, onChange }) {
  return (
    <div style={styles.genderCard}>
      <div style={styles.genderHead}>
        <span style={{ ...styles.genderDot, background: color }}>{tag}</span>
        <span style={styles.genderLabel}>{label}</span>
        <span style={styles.categoryCount}>{data.names.length} nomes</span>
      </div>
      <Field
        label="Nomes (um por linha)"
        value={arrToLines(data.names)}
        onChange={v => onChange({ ...data, names: linesToArr(v) })}
        rows={6}
        placeholder={'João Silva\nPedro Santos'}
      />
      <Field
        label="Cores #hex (uma por linha)"
        value={arrToLines(data.colors)}
        onChange={v => onChange({ ...data, colors: linesToArr(v) })}
        rows={3}
        placeholder={'#2196f3\n#3f51b5'}
        mono
      />
      <Field
        label="Fotos — URL/data-URL (opcional)"
        value={arrToLines(data.photos)}
        onChange={v => onChange({ ...data, photos: linesToArr(v) })}
        rows={2}
        placeholder={'https://...  (vazio = cor + iniciais)'}
        mono
      />
    </div>
  )
}

// ============================================================
//  Editor de um usuário manual
// ============================================================
function ManualEditor({ index, data, onChange, onRemove }) {
  const initials = (data.name || '?').slice(0, 2).toUpperCase()
  return (
    <div style={styles.manualCard}>
      <div style={styles.manualHead}>
        <Avatar src={data.avatarImage || null} color={data.avatarColor} initials={initials} size={40} fontSize={14} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={styles.manualTitle}>{data.name || `Manual #${index + 1}`}</p>
          <p style={styles.manualSub}>@{data.handle || '...'} · {data.comments.length} comentário{data.comments.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-ghost" style={styles.removeBtn} onClick={onRemove} title="Remover">✕</button>
      </div>

      <div style={styles.manualGrid}>
        <Field label="Nome" value={data.name} onChange={v => onChange({ name: v })} placeholder="Seu Amigo" />
        <Field label="@handle" value={data.handle} onChange={v => onChange({ handle: v })} placeholder="seuamigo" mono />
        <div>
          <label style={styles.fieldLabel}>Gênero</label>
          <select
            value={data.gender}
            onChange={e => onChange({ gender: e.target.value })}
            style={styles.select}
          >
            <option value="M">M (masculino)</option>
            <option value="F">F (feminino)</option>
          </select>
        </div>
        <div>
          <label style={styles.fieldLabel}>Cor do avatar</label>
          <div style={styles.colorRow}>
            <input
              type="color"
              value={/^#[0-9a-fA-F]{6}$/.test(data.avatarColor) ? data.avatarColor : '#ff5722'}
              onChange={e => onChange({ avatarColor: e.target.value })}
              style={styles.colorSwatch}
            />
            <input
              type="text"
              value={data.avatarColor}
              onChange={e => onChange({ avatarColor: e.target.value })}
              style={{ ...styles.textInput, fontFamily: 'var(--font-mono)' }}
              placeholder="#ff5722"
            />
          </div>
        </div>
      </div>

      <Field
        label="Foto — URL/data-URL (opcional)"
        value={data.avatarImage}
        onChange={v => onChange({ avatarImage: v })}
        placeholder="https://...  (vazio = cor + iniciais)"
        mono
      />
      <Field
        label="Comentários exatos (um por linha)"
        value={arrToLines(data.comments)}
        onChange={v => onChange({ comments: linesToArr(v) })}
        rows={3}
        placeholder={'comentário exato 1\ncomentário exato 2'}
      />
    </div>
  )
}

// ---- Campo genérico (label + input/textarea) ----
function Field({ label, value, onChange, rows, placeholder, mono }) {
  const common = {
    ...styles.textInput,
    ...(mono ? { fontFamily: 'var(--font-mono)', fontSize: 12 } : {}),
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <label style={styles.fieldLabel}>{label}</label>
      {rows ? (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          rows={rows}
          placeholder={placeholder}
          style={{ ...common, resize: 'vertical', lineHeight: 1.5 }}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          style={common}
        />
      )}
    </div>
  )
}

function GuideCard({ icon, title, file, desc, code }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={styles.guideCard}>
      <div style={styles.guideHeader} onClick={() => setOpen(v => !v)}>
        <span style={styles.guideIcon}>{icon}</span>
        <div style={{ flex: 1 }}>
          <p style={styles.guideTitle}>{title}</p>
          <p style={styles.guideFile}>{file}</p>
        </div>
        <span style={{ color: 'var(--text-secondary)' }}>{open ? '▲' : '▼'}</span>
      </div>
      {open && (
        <div style={styles.guideBody} className="anim-fade">
          <p style={styles.guideDesc}>{desc}</p>
          <pre style={styles.pre}>{code}</pre>
        </div>
      )}
    </div>
  )
}

function categoryLabel(cat) {
  const labels = {
    neutral:    '📝 Neutros (peso duplo)',
    M:          '♂ Masculinos',
    F:          '♀ Femininos',
    viral_only: '🔥 Só em virais',
  }
  return labels[cat] || cat
}

const styles = {
  pageHeader: { padding: '0 16px', height: 53, display: 'flex', alignItems: 'center' },
  pageTitle: { fontSize: 20, fontWeight: 800, color: 'var(--text-primary)' },
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    padding: '16px 16px 40px',
  },
  subtitle: { color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 },
  code: {
    fontFamily: 'var(--font-mono)',
    background: 'var(--bg-raised)',
    padding: '1px 6px',
    borderRadius: 4,
    fontSize: 12,
  },
  tabs: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  tab: {
    padding: '8px 16px',
    borderRadius: 999,
    border: '1px solid var(--border)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    fontSize: 14,
    fontFamily: 'var(--font-body)',
    transition: 'all 0.15s',
  },
  tabActive: { background: 'var(--accent)', color: '#fff', border: '1px solid var(--accent)' },
  sectionDesc: { color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 },
  emptyNote: {
    color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6,
    background: 'var(--bg-base)', border: '1px solid var(--border)',
    borderRadius: 12, padding: '14px 16px',
  },

  typeRow: { display: 'flex', alignItems: 'center', gap: 10 },
  typeBadge: {
    fontSize: 12, fontWeight: 800, color: '#fff',
    borderRadius: 999, padding: '3px 10px',
  },
  typeTitle: { fontWeight: 800, fontSize: 16, color: 'var(--text-primary)' },

  // ---- slider / range cards ----
  rangeCard: {
    background: 'var(--bg-base)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: '12px 14px',
    display: 'flex', flexDirection: 'column', gap: 10,
  },
  rangeHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  rangeLabel: { fontSize: 13, color: 'var(--text-secondary)' },
  rangeValue: { fontSize: 13, fontWeight: 700, color: 'var(--accent)', fontFamily: 'var(--font-mono)' },
  rangeRow: { display: 'flex', alignItems: 'center', gap: 12 },
  range: { flex: 1, accentColor: 'var(--accent)', cursor: 'pointer' },
  numInput: {
    width: 64, padding: '6px 8px', fontSize: 14, borderRadius: 8,
    textAlign: 'center', fontFamily: 'var(--font-mono)',
  },
  unit: { fontSize: 13, color: 'var(--text-secondary)' },

  // ---- gender editor ----
  genderGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 },
  genderCard: {
    background: 'var(--bg-base)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: '12px 14px',
    display: 'flex', flexDirection: 'column', gap: 10,
  },
  genderHead: { display: 'flex', alignItems: 'center', gap: 8 },
  genderDot: {
    width: 24, height: 24, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 12, fontWeight: 800, color: '#fff',
  },
  genderLabel: { fontWeight: 700, fontSize: 14, flex: 1 },

  // ---- fields ----
  fieldLabel: { fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 },
  textInput: {
    width: '100%', padding: '8px 10px', fontSize: 14, borderRadius: 8,
    border: '1px solid var(--border)', boxSizing: 'border-box',
  },
  select: {
    width: '100%', padding: '8px 10px', fontSize: 14, borderRadius: 8,
    border: '1px solid var(--border)', background: 'var(--bg-input)',
    color: 'var(--text-primary)', fontFamily: 'var(--font-body)', cursor: 'pointer',
    boxSizing: 'border-box',
  },
  colorRow: { display: 'flex', gap: 8, alignItems: 'center' },
  colorSwatch: {
    width: 40, height: 36, padding: 2, borderRadius: 8,
    border: '1px solid var(--border)', background: 'var(--bg-input)',
    cursor: 'pointer', flexShrink: 0,
  },

  // ---- manual editor ----
  manualCard: {
    background: 'var(--bg-base)',
    border: '1px solid var(--border)',
    borderRadius: 14,
    padding: '12px 14px',
    display: 'flex', flexDirection: 'column', gap: 12,
  },
  manualHead: { display: 'flex', alignItems: 'center', gap: 10 },
  manualTitle: {
    fontWeight: 700, fontSize: 14, color: 'var(--text-primary)',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  manualSub: { fontSize: 12, color: 'var(--text-secondary)' },
  manualGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: 10,
  },
  removeBtn: { fontSize: 14, color: 'var(--red)', flexShrink: 0, lineHeight: 1 },
  addBtn: { alignSelf: 'flex-start', padding: '8px 16px', fontSize: 14 },

  // ---- code block ----
  codeBlock: {
    background: 'var(--bg-base)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: '14px 16px',
  },
  codeBlockHead: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    gap: 8, marginBottom: 10,
  },
  codeTitle: { fontSize: 13, color: 'var(--text-secondary)' },
  copyBtn: { padding: '5px 14px', fontSize: 13, flexShrink: 0 },
  copyBtnDone: { color: 'var(--green)', borderColor: 'rgba(0,186,124,0.4)' },
  pre: {
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    color: '#a6e3a1',
    background: '#0d1117',
    padding: '12px 14px',
    borderRadius: 8,
    overflow: 'auto',
    lineHeight: 1.6,
    whiteSpace: 'pre',
  },
  categoryBlock: {
    background: 'var(--bg-base)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    padding: '12px 14px',
    marginBottom: 8,
  },
  categoryHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: { fontWeight: 700, fontSize: 14 },
  categoryCount: { color: 'var(--text-secondary)', fontSize: 12 },
  commentList: { display: 'flex', flexWrap: 'wrap', gap: 6 },
  commentChip: {
    background: 'var(--bg-raised)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    padding: '4px 10px',
    fontSize: 12,
    color: 'var(--text-secondary)',
  },
  guideCard: {
    background: 'var(--bg-base)',
    border: '1px solid var(--border)',
    borderRadius: 14,
    overflow: 'hidden',
  },
  guideHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '14px 16px',
    cursor: 'pointer',
    userSelect: 'none',
  },
  guideIcon: { fontSize: 22 },
  guideTitle: { fontWeight: 700, fontSize: 15 },
  guideFile: { color: 'var(--accent)', fontSize: 12, fontFamily: 'var(--font-mono)' },
  guideBody: {
    borderTop: '1px solid var(--border)',
    padding: '14px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  guideDesc: { color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 },
}
