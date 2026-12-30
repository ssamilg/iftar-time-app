import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cities } from '../src/data/cities.js'
import { normalizeTurkish } from '../src/utils/diyanetFormat.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const distDir = join(root, 'dist')
const siteOrigin = 'https://iftar.app'

function toCitySlug(cityName) {
  return normalizeTurkish(String(cityName)).toLowerCase()
}

function cityPageMeta(cityName) {
  const slug = toCitySlug(cityName)
  const path = `/${slug}`
  const title = `${cityName} iftar vakti | iftar.app`
  const description =
    `${cityName} için iftar ve imsak sayacı ile namaz vakitleri. ` +
    `Ramazan 2027 imsakiyesi ve günlük vakitler iftar.app üzerinde.`
  const canonical = `${siteOrigin}${path}`
  const heading = `${cityName} iftar vakti`

  return { slug, path, title, description, canonical, heading }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function replaceTagContent(html, pattern, replacement) {
  return html.replace(pattern, replacement)
}

function injectCityHtml(shellHtml, cityName) {
  const meta = cityPageMeta(cityName)
  const safeTitle = escapeHtml(meta.title)
  const safeDescription = escapeHtml(meta.description)
  const safeCanonical = escapeHtml(meta.canonical)
  const safeHeading = escapeHtml(meta.heading)
  let html = shellHtml

  html = replaceTagContent(html, /<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
  html = replaceTagContent(
    html,
    /<meta name="description" content="[^"]*">/i,
    `<meta name="description" content="${safeDescription}">`
  )
  html = replaceTagContent(
    html,
    /<meta property="og:title" content="[^"]*">/i,
    `<meta property="og:title" content="${safeTitle}">`
  )
  html = replaceTagContent(
    html,
    /<meta property="og:description" content="[^"]*">/i,
    `<meta property="og:description" content="${safeDescription}">`
  )
  html = replaceTagContent(
    html,
    /<meta property="og:url" content="[^"]*">/i,
    `<meta property="og:url" content="${safeCanonical}">`
  )
  html = replaceTagContent(
    html,
    /<meta name="twitter:title" content="[^"]*">/i,
    `<meta name="twitter:title" content="${safeTitle}">`
  )
  html = replaceTagContent(
    html,
    /<meta name="twitter:description" content="[^"]*">/i,
    `<meta name="twitter:description" content="${safeDescription}">`
  )
  html = replaceTagContent(
    html,
    /<link rel="canonical" href="[^"]*">/i,
    `<link rel="canonical" href="${safeCanonical}">`
  )
  html = html.replace(
    /<div id="app"><\/div>/i,
    `<div id="app"><h1>${safeHeading}</h1></div>`
  )

  return html
}

function buildCityDirectoryHtml() {
  const links = cities
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
    .map((city) => {
      const meta = cityPageMeta(city.name)
      return `<a href="${meta.path}">${escapeHtml(city.name)}</a>`
    })
    .join('\n      ')

  return `<nav class="city-seo-nav" aria-label="Türkiye şehir iftar vakitleri">
    <p class="city-seo-nav__title">Türkiye iftar vakitleri</p>
    <div class="city-seo-nav__links">
      ${links}
    </div>
  </nav>`
}

function ensureCityNav(html) {
  let result = html

  if (!html.includes('class="city-seo-nav"')) {
    result = html.replace('</body>', `${buildCityDirectoryHtml()}\n  </body>`)
  }

  return result
}

function buildSitemapXml() {
  const today = new Date().toISOString().slice(0, 10)
  const urls = [
    { loc: `${siteOrigin}/`, priority: '1.0' },
    ...cities.map((city) => ({
      loc: `${siteOrigin}${cityPageMeta(city.name).path}`,
      priority: '0.8'
    }))
  ]

  const body = urls
    .map((entry) => {
      return `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`
}

function assertPrerender(shellHtml) {
  const missing = []

  for (const city of cities) {
    const meta = cityPageMeta(city.name)
    const filePath = join(distDir, meta.slug, 'index.html')

    try {
      const html = readFileSync(filePath, 'utf8')

      if (!html.includes(`<title>${escapeHtml(meta.title)}</title>`)) {
        missing.push(`${meta.slug}:title`)
      }

      if (!html.includes(`<h1>${escapeHtml(meta.heading)}</h1>`)) {
        missing.push(`${meta.slug}:h1`)
      }

      if (!html.includes(`href="${escapeHtml(meta.canonical)}"`)) {
        missing.push(`${meta.slug}:canonical`)
      }
    } catch {
      missing.push(`${meta.slug}:file`)
    }
  }

  const sitemap = readFileSync(join(distDir, 'sitemap.xml'), 'utf8')
  const locCount = (sitemap.match(/<loc>/g) || []).length

  if (cities.length !== 81) {
    throw new Error(`Expected 81 cities, found ${cities.length}`)
  }

  if (locCount !== 82) {
    throw new Error(`Expected sitemap with 82 locs (home + 81), found ${locCount}`)
  }

  if (!shellHtml.includes('id="app"')) {
    throw new Error('Built index.html is missing #app')
  }

  if (missing.length > 0) {
    throw new Error(`Prerender assertion failed: ${missing.slice(0, 10).join(', ')}`)
  }
}

function main() {
  const shellPath = join(distDir, 'index.html')
  const shellHtml = ensureCityNav(readFileSync(shellPath, 'utf8'))

  writeFileSync(shellPath, shellHtml)

  for (const city of cities) {
    const meta = cityPageMeta(city.name)
    const cityDir = join(distDir, meta.slug)
    mkdirSync(cityDir, { recursive: true })
    writeFileSync(join(cityDir, 'index.html'), injectCityHtml(shellHtml, city.name))
  }

  writeFileSync(join(distDir, 'sitemap.xml'), buildSitemapXml())
  assertPrerender(shellHtml)

  console.log(`Prerendered ${cities.length} city pages and sitemap.xml`)
}

main()
