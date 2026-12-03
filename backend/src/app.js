import express from 'express'
import cors from 'cors'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export function createApp(db, { serveFrontend = false } = {}) {
  const app = express()
  app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }))
  app.use(express.json({ limit: '256kb' }))
  const getNote = db.prepare('SELECT * FROM notes WHERE id = ?')
  const listNotes = db.prepare('SELECT * FROM notes ORDER BY is_pinned DESC, updated_at DESC, id DESC')
  const insert = db.prepare('INSERT INTO notes (title, content, is_pinned) VALUES (?, ?, ?)')
  const update = db.prepare('UPDATE notes SET title = ?, content = ?, is_pinned = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
  const remove = db.prepare('DELETE FROM notes WHERE id = ?')
  const parseId = req => /^\d+$/.test(req.params.id) && Number.isSafeInteger(Number(req.params.id)) && Number(req.params.id) > 0 ? Number(req.params.id) : null
  function validate(body, existing) {
    const { title, content } = body || {}
    const pinned = body?.is_pinned ?? existing?.is_pinned ?? 0
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 120) return { error: 'Title must contain 1–120 characters.' }
    if (typeof content !== 'string' || !content.trim() || content.length > 20000) return { error: 'Content must contain 1–20,000 characters.' }
    if (![0, 1, true, false].includes(pinned)) return { error: 'Invalid pin status.' }
    return { title: title.trim(), content, pinned: Number(pinned) }
  }
  app.get('/api/health', (req, res) => { db.prepare('SELECT 1').get(); res.json({ status: 'ok', database: 'connected' }) })
  app.get('/api/notes', (req, res) => res.json(listNotes.all()))
  app.get('/api/notes/:id', (req, res) => {
    const id = parseId(req)
    if (!id) return res.status(400).json({ message: 'Invalid note ID.' })
    const note = getNote.get(id)
    return note ? res.json(note) : res.status(404).json({ message: 'Note not found.' })
  })
  app.post('/api/notes', (req, res) => {
    const v = validate(req.body)
    if (v.error) return res.status(400).json({ message: v.error })
    const result = insert.run(v.title, v.content, v.pinned)
    const id = Number(result.lastInsertRowid)
    res.location(`/api/notes/${id}`).status(201).json(getNote.get(id))
  })
  app.put('/api/notes/:id', (req, res) => {
    const id = parseId(req)
    if (!id) return res.status(400).json({ message: 'Invalid note ID.' })
    const note = getNote.get(id)
    if (!note) return res.status(404).json({ message: 'Note not found.' })
    const v = validate(req.body, note)
    if (v.error) return res.status(400).json({ message: v.error })
    update.run(v.title, v.content, v.pinned, id)
    res.json(getNote.get(id))
  })
  app.delete('/api/notes/:id', (req, res) => {
    const id = parseId(req)
    if (!id) return res.status(400).json({ message: 'Invalid note ID.' })
    if (!remove.run(id).changes) return res.status(404).json({ message: 'Note not found.' })
    res.status(204).end()
  })
  app.use('/api', (req, res) => res.status(404).json({ message: 'API endpoint not found.' }))
  const dist = fileURLToPath(new URL('../../frontend/dist/', import.meta.url))
  if (serveFrontend && existsSync(dist)) {
    app.use(express.static(dist))
    app.get('/', (req, res) => res.sendFile(`${dist}index.html`))
  } else app.get('/', (req, res) => res.json({ message: 'NoteSpace API is running' }))
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err)
    if (err.status === 400 || err.status === 413) return res.status(err.status).json({ message: err.status === 413 ? 'Request too large.' : 'Invalid JSON.' })
    console.error(err)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  })
  return app
}
