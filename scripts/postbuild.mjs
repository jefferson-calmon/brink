import { copyFile, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const directive = '"use client";\n'

const prependDirective = async (file) => {
  const path = join(dist, file)
  const source = await readFile(path, 'utf8')

  if (source.startsWith('"use client"') || source.startsWith("'use client'")) return

  await writeFile(path, directive + source)
}

await Promise.all([
  prependDirective('index.mjs'),
  prependDirective('index.cjs'),
  copyFile(join(root, 'src', 'styles.css'), join(dist, 'styles.css')),
])
