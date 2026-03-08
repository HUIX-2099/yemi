import { useEffect, useRef, useState } from 'react'
import './App.css'

const HERO_IMAGE = '/images/bdaf56a8-c56a-4def-8c5a-1dbfbeabea86.jpg'
const ALL_IMAGES = [
  '/images/bdaf56a8-c56a-4def-8c5a-1dbfbeabea86.jpg',
  '/images/33f46c0d-faab-4f1a-b3cc-85d65b65f07f.jpg',
  '/images/44c8f0da-4e44-4b87-9139-746b55854679.jpg',
  '/images/5001743f-ed9f-4dbb-9cdd-77b8b1117ed4.jpg',
  '/images/69f932e9-c67f-4254-85ea-47641fd54ee6.jpg',
  '/images/a0afa582-3c3b-4426-a378-496f2d6da311.jpg',
  '/images/f20e99db-f6d9-46a9-ba6a-2e12633ada9d.jpg',
]

const NAV_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#leadership', label: 'Leadership' },
  { href: '#community', label: 'Community' },
  { href: '#portfolio', label: 'Portfolio' },
  { href: '#key-info', label: 'Key Info' },
]

function useIntersection(threshold = 0.1) {
  const ref = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold })
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return { ref, visible }
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState('')
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id)
        }
      },
      { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) obs.observe(el)
    })
    return () => obs.disconnect()
  }, [ids.join(',')])
  return active
}

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />
}

function ImgWithSkeleton({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <div className={`img-skeleton-wrap ${className ?? ''}`}>
      {!loaded && <Skeleton className="img-skeleton" />}
      <img src={src} alt={alt} onLoad={() => setLoaded(true)} className={loaded ? 'loaded' : ''} />
    </div>
  )
}

function Slideshow({ images }: { images: string[] }) {
  const [idx, setIdx] = useState(0)
  const timerRef = useRef<ReturnType<typeof setInterval>>()
  useEffect(() => {
    timerRef.current = setInterval(() => setIdx(i => (i + 1) % images.length), 4000)
    return () => clearInterval(timerRef.current!)
  }, [images.length])
  const go = (n: number) => setIdx(((idx + n) % images.length + images.length) % images.length)

  return (
    <div className="slideshow">
      <div className="slideshow-track">
        {images.map((src, i) => (
          <div key={src} className={`slideshow-slide ${i === idx ? 'active' : ''}`}>
            <ImgWithSkeleton src={src} alt={`Yemi Adetola ${i + 1}`} />
          </div>
        ))}
      </div>
      <button className="slideshow-btn prev" onClick={() => go(-1)} aria-label="Previous" />
      <button className="slideshow-btn next" onClick={() => go(1)} aria-label="Next" />
      <div className="slideshow-dots">
        {images.map((_, i) => (
          <button key={i} className={`dot ${i === idx ? 'active' : ''}`} onClick={() => setIdx(i)} aria-label={`Go to slide ${i + 1}`} />
        ))}
      </div>
    </div>
  )
}

function Section({ id, num, title, children, className = '' }: { id: string; num: string; title: string; children: React.ReactNode; className?: string }) {
  const { ref, visible } = useIntersection(0.15)
  return (
    <section id={id} ref={ref} className={`doc-section ${visible ? 'visible' : ''} ${className}`}>
      <h2 className="section-title"><span className="section-num">{num}</span> {title}</h2>
      {children}
    </section>
  )
}

function App() {
  const [navOpen, setNavOpen] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof localStorage !== 'undefined' && localStorage.getItem('theme')) {
      return localStorage.getItem('theme') as 'light' | 'dark'
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  const activeSection = useActiveSection(NAV_LINKS.map(l => l.href.slice(1)))

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light')

  const siteUrl = typeof window !== 'undefined' ? encodeURIComponent(window.location.href) : ''
  const qrSrc = siteUrl ? `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${siteUrl}` : ''

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <a href="#" className="logo">Yemi Adetola</a>
          <nav className={`nav ${navOpen ? 'open' : ''}`} aria-label="Main navigation">
            {NAV_LINKS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className={activeSection === href.slice(1) ? 'active' : ''}
                onClick={() => setNavOpen(false)}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <label className="theme-switch" aria-label="Toggle dark mode">
              <input type="checkbox" checked={theme === 'dark'} onChange={toggleTheme} />
              <span className="theme-slider" />
            </label>
            <button className="nav-toggle" aria-label="Toggle menu" type="button" onClick={() => setNavOpen(v => !v)}>
              <span /><span /><span />
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-bg" />
          <span className="hero-num">01</span>
          <div className="hero-content">
            <div className="hero-image-wrap">
              <ImgWithSkeleton src={HERO_IMAGE} alt="Yemi Adetola" className="hero-image" />
              {qrSrc && (
                <div className="hero-qr">
                  <img src={qrSrc} alt="QR code to share" width={100} height={100} className="qr-img" />
                  <span className="hero-qr-label">Scan to share</span>
                </div>
              )}
            </div>
            <div className="hero-text">
              <p className="hero-label">District 32 · Anne Arundel County</p>
              <h1>Yemi Adetola</h1>
              <p className="hero-tagline">Public Servant · Community Advocate · Democratic Leader</p>
              <p className="hero-sub">Strengthening representation, accountability, and civic engagement in District 32 and Anne Arundel County.</p>
            </div>
          </div>
        </section>

        <div className="doc-container doc-style">
          <article className="doc-body">
            <Section id="about" num="02" title="About">
              <p>Yemi Adetola is a dedicated public servant, community advocate, and Democratic leader committed to strengthening representation, accountability, and civic engagement in District 32 and Anne Arundel County.</p>
              <p>He currently serves as a member of the District 32 Democratic Central Committee, where he holds the role of Parliamentarian for the Anne Arundel County Democratic Central Committee and is the Chairman of the Rules &amp; Bylaws Subcommittee. In these roles, Yemi helps ensure that party operations remain transparent, fair, and grounded in democratic principles.</p>
              <p>Professionally, Yemi works as an Operations Manager for Metropolis Technologies, bringing a results-driven, operational mindset to both his professional and public service roles.</p>
            </Section>

            <Section id="community" num="03" title="Community Leadership">
              <p>Yemi is the Cofounder of <strong>African Diaspora Affairs of Anne Arundel County</strong>, an organization that serves as a liaison between the County Executive&apos;s Office and Black, African, and Caribbean residents, as well as Black-owned businesses across the county. Through this work, he advocates for inclusive policy engagement, economic opportunity, and meaningful community partnerships.</p>
              <p>He also serves as <strong>Vice Chairman of the Laurel Race Course Impact Fund</strong>, which administers county-awarded funds to support for-profit and nonprofit organizations serving residents and businesses within a three-mile radius of the Laurel Race Course.</p>
              <p>In addition, Yemi is a member of the <strong>Interfaith Council of Anne Arundel County</strong>, working collaboratively with faith leaders and the County Executive&apos;s Office to promote unity, dialogue, and community well-being.</p>
            </Section>

            <Section id="values" num="04" title="Values & Inspiration">
              <p>Yemi is a former U.S. Army Reservist, an experience that continues to shape his values of service, discipline, and leadership.</p>
              <p>Guided by Dr. Martin Luther King Jr.&apos;s unwavering commitment to justice, equality, service, and the dignity of every person, Yemi is continually inspired to stand for justice, equity, and access for all. These principles inform both his leadership style and his lifelong dedication to public service.</p>
              <p>He is happily married to Kemi Adetola, and together they are proud parents of twins, Tobi (son) and Tomi (daughter). Family, faith, and service remain central to Yemi&apos;s commitment to public leadership.</p>
            </Section>

            <Section id="portfolio" num="05" title="Portfolio" className="portfolio-section">
              <Slideshow images={ALL_IMAGES} />
              <div className="portfolio-grid">
                {ALL_IMAGES.map((src, i) => (
                  <div key={src} className="portfolio-item">
                    <ImgWithSkeleton src={src} alt={`Yemi Adetola ${i + 1}`} />
                    <span className="portfolio-num">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                ))}
              </div>
            </Section>
          </article>

          <aside className="doc-sidebar">
            <Section id="key-info" num="—" title="Key Information">
              <div className="info-card">
                <dl className="info-list">
                  <div><dt>Candidate</dt><dd>Yemi Adetola</dd></div>
                  <div><dt>Office Sought</dt><dd>District 32 Democratic Central Committee</dd></div>
                </dl>
              </div>
            </Section>
            <Section id="leadership" num="—" title="Current Roles">
              <ul className="role-list">
                <li>Member, District 32 Democratic Central Committee</li>
                <li>Parliamentarian, Anne Arundel County Democratic Central Committee</li>
                <li>Chairman, Rules &amp; Bylaws Subcommittee</li>
              </ul>
            </Section>
            <Section id="professional" num="—" title="Professional Experience">
              <p>Operations Manager, Metropolis Technologies</p>
            </Section>
            <Section id="community-roles" num="—" title="Community Leadership">
              <ul className="role-list">
                <li>Cofounder, African Diaspora Affairs of Anne Arundel County</li>
                <li>Vice Chairman, Laurel Race Course Impact Fund</li>
                <li>Member, Interfaith Council of Anne Arundel County</li>
              </ul>
            </Section>
            <Section id="military" num="—" title="Military Service">
              <p>Former U.S. Army Reservist</p>
            </Section>
            <Section id="family" num="—" title="Family">
              <p>Married to Kemi Adetola · Proud father of twins, Tobi and Tomi</p>
            </Section>
          </aside>
        </div>
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span className="footer-num">01</span>
          <p>&copy; {new Date().getFullYear()} Yemi Adetola. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

export default App
