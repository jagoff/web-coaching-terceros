import { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://eleva-consultoria.com'
  const currentDate = new Date().toISOString()

  // Define pages with their Spanish and English paths.
  // Only the homepage has an English version (app/en/page.tsx); listing English
  // subpages that don't exist sends Google to 404s.
  const pages: { es: string; en?: string; priority: number }[] = [
    { es: '/', en: '/en', priority: 1.0 },
    { es: '/servicios', priority: 0.9 },
    { es: '/precios', priority: 0.8 },
    { es: '/casos-de-estudio', priority: 0.8 },
    { es: '/testimonios', priority: 0.8 },
    { es: '/faq', priority: 0.7 },
    { es: '/sobre-mi', priority: 0.8 },
    { es: '/madurez-empresarial', priority: 0.7 },
  ]

  // Generate sitemap entries for both languages
  const sitemapEntries: MetadataRoute.Sitemap = []

  pages.forEach(page => {
    if (!page.en) {
      sitemapEntries.push({
        url: `${baseUrl}${page.es}`,
        lastModified: currentDate,
        changeFrequency: 'weekly',
        priority: page.priority,
      })
      return
    }

    // Spanish version
    sitemapEntries.push({
      url: `${baseUrl}${page.es}`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: page.priority,
      alternates: {
        languages: {
          es: `${baseUrl}${page.es}`,
          en: `${baseUrl}${page.en}`,
        },
      },
    })

    // English version
    sitemapEntries.push({
      url: `${baseUrl}${page.en}`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: page.priority,
      alternates: {
        languages: {
          es: `${baseUrl}${page.es}`,
          en: `${baseUrl}${page.en}`,
        },
      },
    })
  })

  return sitemapEntries
}
