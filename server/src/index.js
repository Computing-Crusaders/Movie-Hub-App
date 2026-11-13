// AI-assisted - see AI-USAGE.md #1
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createApp } from './app.js'
import { openDatabase } from './db.js'

// node:sqlite is only stable enough from Node 22.13 onward.
const [major, minor] = process.versions.node.split('.').map(Number)
if (major < 22 || (major === 22 && minor < 13)) {
  console.error(`MovieHub server needs Node 22.13 or newer (you have ${process.versions.node}).`)
  process.exit(1)
}

const PORT = Number(process.env.PORT) || 3001
const DATABASE_PATH = process.env.DATABASE_PATH || './data/moviehub.db'

mkdirSync(dirname(DATABASE_PATH), { recursive: true })

const db = openDatabase(DATABASE_PATH)
const app = createApp(db)

app.listen(PORT, () => {
  console.log(`MovieHub server listening on http://localhost:${PORT}`)
})
