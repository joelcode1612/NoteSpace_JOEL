import { test } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { openDatabase } from '../src/database.js'
import { createApp } from '../src/app.js'

test('notes API: full CRUD, validation, pin, missing IDs', async () => {
  const db = openDatabase(':memory:')
  try {
    const api = request(createApp(db))
    await api.get('/api/health').expect(200)
    assert.deepEqual((await api.get('/api/notes').expect(200)).body, [])
    await api.post('/api/notes').send({ title: ' ', content: 'x' }).expect(400)
    const { body: note } = await api.post('/api/notes').send({ title: 'First note', content: 'Hello' }).expect(201)
    const path = `/api/notes/${note.id}`
    assert.equal((await api.get(path).expect(200)).body.title, 'First note')
    const { body: edited } = await api.put(path).send({ title: 'Edited', content: 'Updated', is_pinned: 1 }).expect(200)
    assert.equal(edited.is_pinned, 1)
    assert.equal(edited.content, 'Updated')
    await api.put(path).send({ title: 'Edited', content: ' ' }).expect(400)
    assert.equal((await api.get('/api/notes').expect(200)).body.length, 1)
    await api.delete(path).expect(204)
    await api.get(path).expect(404)
    await api.get('/api/notes/abc').expect(400)
    await api.delete(path).expect(404)
  } finally { db.close() }
})
