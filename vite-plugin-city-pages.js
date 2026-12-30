import {
  buildCityDirectoryHtml,
  isCitySlugPath,
  parseCitySlugFromPath
} from './src/utils/citySlug.js'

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
        const slug = parseCitySlugFromPath(pathname)

        if (slug && isCitySlugPath(pathname) && !pathname.endsWith('.html')) {
          req.url = `/${slug}.html` + (url.includes('?') ? `?${url.split('?')[1]}` : '')
        }

        next()
      })
    }
  }
}
