export function scrollToElement(href: string, offset = -80) {
  const el = document.querySelector(href)
  if (!el) return

  const top = el.getBoundingClientRect().top + window.scrollY + offset
  window.scrollTo({ top, behavior: 'smooth' })
}

export function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

// ClientLayout strips the URL hash on load (so the site always opens at the
// top), so cross-page section links carry the target in sessionStorage instead.
const PENDING_SECTION_KEY = 'eleva:pending-section'
const PENDING_SECTION_TIMEOUT_MS = 4000
const PENDING_SECTION_POLL_MS = 100

export function navigateToSection(sectionId: string, homePath: string) {
  sessionStorage.setItem(PENDING_SECTION_KEY, sectionId)
  window.location.href = homePath
}

// Below-fold sections are dynamic imports, so wait for the target to mount.
export function scrollToPendingSection(): () => void {
  const sectionId = sessionStorage.getItem(PENDING_SECTION_KEY)
  if (!sectionId) return () => {}
  sessionStorage.removeItem(PENDING_SECTION_KEY)

  const startedAt = Date.now()
  const timer = setInterval(() => {
    if (document.getElementById(sectionId)) {
      clearInterval(timer)
      scrollToElement(`#${sectionId}`)
    } else if (Date.now() - startedAt > PENDING_SECTION_TIMEOUT_MS) {
      clearInterval(timer)
    }
  }, PENDING_SECTION_POLL_MS)
  return () => clearInterval(timer)
}
