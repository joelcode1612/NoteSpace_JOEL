import 'dotenv/config'
import { openDatabase } from './database.js'
import { createApp } from './app.js'

const db = openDatabase()
const port = Number(process.env.PORT || 3000)
const app = createApp(db, { serveFrontend: process.env.NODE_ENV === 'production' })
const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Backend running at http://localhost:${port}`)
  console.log('SQLite database connected')
})
function shutdown() { server.close(() => { db.close(); process.exit(0) }) }
process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
