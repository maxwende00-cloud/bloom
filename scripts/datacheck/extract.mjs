// Usage: node extract.mjs <page.html> -> plain text of an NC State plant page (description + attribute fields)
import { readFileSync } from 'node:fs'

const html = readFileSync(process.argv[2], 'utf8')
let main = html
const start = html.search(/<h1/i)
if (start > 0) main = html.slice(start)
const end = main.search(/<footer/i)
if (end > 0) main = main.slice(0, end)

const text = main
  .replace(/<script[\s\S]*?<\/script>/gi, '')
  .replace(/<style[\s\S]*?<\/style>/gi, '')
  .replace(/<(dt|h\d)[^>]*>/gi, '\n## ')
  .replace(/<(dd|li)[^>]*>/gi, '\n- ')
  .replace(/<(br|\/p|\/div|\/dd|\/li|\/h\d)[^>]*>/gi, '\n')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#x27;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;|&lsquo;/g, "'").replace(/&quot;|&ldquo;|&rdquo;/g, '"').replace(/&deg;/g, '°').replace(/&ndash;|&mdash;/g, '-')
  .replace(/[ \t]+/g, ' ')
  .split('\n').map((l) => l.trim()).filter(Boolean)
  .filter((l, i, a) => l !== a[i - 1])
  .filter((l) => !/data-|Download Image|^CC BY|^Public Domain|^"|^-$|^##$|AWSAccessKeyId|jpe?g|Add$|^Play pronunciation/.test(l))
  .join('\n')

process.stdout.write(text)
