import { cities } from './src/data/cities.js'
import { normalizeTurkish } from './src/utils/diyanetFormat.js'

function toCitySlug(cityName) {
  return normalizeTurkish(String(cityName)).toLowerCase()
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildCityDirectoryHtml() {
  const links = cities
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
    .map((city) => {
      const slug = toCitySlug(city.name)
      return `<a href="/${slug}">${escapeHtml(city.name)}</a>`
    })
    .join('\n      ')

  return `<nav class="city-seo-nav" aria-label="Türkiye şehir iftar vakitleri">
    <p class="city-seo-nav__title">Türkiye iftar vakitleri</p>
    <div class="city-seo-nav__links">
      ${links}
    </div>
  </nav>`
}

function isCitySlugPath(pathname) {
  const trimmed = String(pathname || '/').replace(/\/+$/, '') || '/'
  let isCity = false

  if (trimmed !== '/') {
    const parts = trimmed.split('/').filter(Boolean)

    if (parts.length === 1) {
      const slug = parts[0].toLowerCase()
      isCity = cities.some((city) => toCitySlug(city.name) === slug)
    }
  }

  return isCity
}

export function cityPagesPlugin() {
  const navHtml = buildCityDirectoryHtml()

  return {
    name: 'city-pages',
    transformIndexHtml(html) {
      let result = html

      if (!html.includes('class="city-seo-nav"')) {
        result = html.replace('</body>', `${navHtml}\n  </body>`)
      }

      return result
    },
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url || '/'
        const pathname = url.split('?')[0]

        if (isCitySlugPath(pathname)) {
          req.url = '/' + (url.includes('?') ? `?${url.split('?')[1]}` : '')
        }

        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url || '/'
        const pathname = url.split('?')[0]

        if (isCitySlugPath(pathname) && !pathname.endsWith('.html')) {
          const slug = pathname.replace(/^\/+|\/+$/g, '')
          req.url = `/${slug}/` + (url.includes('?') ? `?${url.split('?')[1]}` : '')
        }

        next()
      })
    }
  }
}
