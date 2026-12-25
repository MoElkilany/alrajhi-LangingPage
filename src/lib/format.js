import { useEffect } from 'react'
import { COMPANY } from './site'

export const isEmpty = (value) => {
  const text = String(value ?? '').trim()
  return text === '' || Number(text) === 0
}

export const number = (value) => Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 })
export const price = (value) => `${number(value)} ج.م`
export const area = (value) => (Number.isNaN(Number(value)) ? value : `${number(value)} م²`)

/** Arabic counting: "وحدة واحدة", "وحدتان", "5 وحدات", "15 وحدة". */
export function count(n, [one, two, few, many]) {
  if (n === 1) return one
  if (n === 2) return two
  return `${number(n)} ${n % 100 >= 3 && n % 100 <= 10 ? few : many}`
}
export const units = (n) => count(n, ['وحدة واحدة', 'وحدتان', 'وحدات', 'وحدة'])
export const projects = (n) => count(n, ['مشروع واحد', 'مشروعان', 'مشاريع', 'مشروع'])

/** Keeps a dash with the word before it, so no line starts with one. */
export const keepDashes = (text = '') => text.replace(/\s+-\s+/g, '\u00a0- ')

/** "الحي الثاني شرق - قطعة 135" is a district and a plot; malls have one plain name. */
export function splitName(name = '') {
  const [first, ...rest] = name.trim().split(/\s+-\s+/)
  return rest.length ? { place: first, title: rest.join(' - ') } : { place: '', title: first }
}

/** The plot number carries a residential project's name: "قطعة 135" is the word قطعة and the number 135. */
export function plotOf(name) {
  const { place, title } = splitName(name)
  const match = place && title.match(/^(\D*?)\s*(\d[\d\s&-]*\d|\d)(\s?أ(?=\s|$))?\s*(.*)$/)
  return match ? { place, label: match[1], number: match[2] + (match[3] ?? ''), rest: match[4] } : { place, title }
}

/** The summary is written as "point | point"; one that only repeats the name adds nothing. */
export const summaryPoints = ({ summary, name }) =>
  (summary ?? '').split('|').map((point) => point.trim()).filter((point) => point && point !== name)

const STATUS = {
  available: { label: 'متاحة', order: 0 },
  reserved: { label: 'محجوزة', order: 1 },
  sold: { label: 'مباعة', order: 2 },
}
export const unitStatus = (status) => STATUS[status] ?? STATUS.available
export const soldLast = (list) =>
  [...list].sort((a, b) => unitStatus(a.status).order - unitStatus(b.status).order || a.price - b.price)

/** The dashboard's plain text, as headings, paragraphs and lists. */
export function textBlocks(text = '') {
  const blocks = []
  const lines = String(text ?? '').split(/\r?\n/).map((line) => line.trim())
  const isItem = (line) => /^[•▪●*-]\s*/.test(line)

  lines.forEach((line, index) => {
    if (!line) return
    if (isItem(line)) {
      const item = line.replace(/^[•▪●*-]\s*/, '')
      const last = blocks.at(-1)
      if (last?.type === 'list') last.items.push(item)
      else blocks.push({ type: 'list', items: [item] })
      return
    }
    const next = lines.slice(index + 1).find(Boolean)
    const clean = line.replace(/^(\p{Extended_Pictographic}|\u200d|\ufe0f|\s)+/u, '')
    if (clean) blocks.push({ type: next && isItem(next) ? 'heading' : 'text', text: clean.replace(/\s*[:：]$/, next && isItem(next) ? '' : '$&') })
  })
  return shortLinesAsList(blocks)
}

/** Each heading with what follows it, so a long description can be laid out as a sheet of topics. */
export function textTopics(text) {
  const topics = []
  textBlocks(text).forEach((block) => {
    if (block.type === 'heading') topics.push({ title: block.text, blocks: [] })
    else {
      if (!topics.length) topics.push({ blocks: [] })
      topics.at(-1).blocks.push(block)
    }
  })
  return topics.filter((topic) => topic.blocks.length)
}

/** Three or more short lines in a row ("3 حمام", "مطبخ", ...) were meant as a list. */
function shortLinesAsList(blocks) {
  const isShort = (block) => block.type === 'text' && block.text.length <= 60
  const result = []
  for (let i = 0; i < blocks.length;) {
    let end = i
    while (end < blocks.length && isShort(blocks[end])) end++
    if (end - i >= 3) result.push({ type: 'list', items: blocks.slice(i, end).map((block) => block.text) })
    else result.push(...blocks.slice(i, Math.max(end, i + 1)))
    i = Math.max(end, i + 1)
  }
  return result
}

export function usePageTitle(title) {
  useEffect(() => {
    if (title) document.title = `${title} | الراجحي`
    else if (title === '') document.title = `شركة ${COMPANY}`
  }, [title])
}
