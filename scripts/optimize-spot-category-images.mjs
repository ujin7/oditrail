import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const imageDir = path.join(rootDir, 'src', 'assets', 'spot-categories')

const images = [
  'history.webp',
  'nature.webp',
  'culture.webp',
]

for (const imageName of images) {
  const imagePath = path.join(imageDir, imageName)
  const input = await readFile(imagePath)

  const output = await sharp(input)
    .resize({
      width: 320,
      height: 320,
      fit: 'cover',
      position: 'center',
      withoutEnlargement: true,
    })
    .webp({
      quality: 74,
      effort: 6,
    })
    .toBuffer()

  await writeFile(imagePath, output)
}
