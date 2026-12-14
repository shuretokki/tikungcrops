import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'

const source = new URL('./fixtures/json/', import.meta.url)
const destination = new URL('../public/json/', import.meta.url)

if (!existsSync(destination)) {
  mkdirSync(destination)
  try {
    cpSync(source, destination, { recursive: true, force: false, errorOnExist: true })
  } catch (error) {
    rmSync(destination, { recursive: true, force: true })
    throw error
  }
}
