'use client'
import Image from './SafeImage'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Icon, Logo } from './Icons'
import { industries, photo, process, projectData, services } from './data'
import Quote from './Quote'
import Portal from './Portal'
import ContactForm from './ContactForm'
import { usePremiumMotion } from './Motion'
import './motion.css'

export default function App({ initialPage = 'home' }: { initialPage?: string }) {
  const router = useRouter()
  usePremiumMotion()
  const [page, setPage] = useState(initialPage)
  const [menu, setMenu] = useState(false)
  const [dropdown, setDropdown] = useState(false)
  const [filter, setFilter] = useState('All projects')
  const [project, setProject] = useState<(typeof projectData)[0] | null>(null)
  const [contactDone, setContactDone] = useState(false)
  useEffect(() => {
    setPage(initialPage)
  }, [initialPage])
  const go = (p: string) => {
    setMenu(false)
    setDropdown(false)
    router.push(p === 'home' ? '/' : `/${p}`)
  }
  const button = (text: string, target: string, variant = '') => (
    <button className={`btn ${variant}`} onClick={() => go(target)}>
      {text}
      <Icon name="arrow" size={17} />
    </button>
  )
  const sectionHeading = (eyebrow: string, title: string, description?: string) => (
    <div className="section-heading">
      <div>
        <div className="eyebrow">
          <span />
          {eyebrow}
        </div>
        <h2>{title}</h2>
      </div>
      {description && <p>{description}</p>}
    </div>
  )
  const serviceCards = (limit = 7) => (
    <div className="service-grid">
      {services.slice(0, limit).map((s, i) => (
        <button className="service-card" key={s.title} onClick={() => go(`service-${i}`)}>
          <div className="service-image">
            <Image width={1400} height={900} src={photo(s.image)} alt={s.title} loading="lazy" />
            <span className="service-number">0{i + 1}</span>
            <span className="service-icon">
              <Icon name={s.icon} size={23} />
            </span>
          </div>
          <div className="service-body">
            <h3>{s.title}</h3>
            <p>{s.short}</p>
            <span className="text-link">
              Explore service <Icon name="arrow" size={17} />
            </span>
          </div>
        </button>
      ))}
    </div>
  )
  const projectsSection = (full = false) => (
    <>
      <div className="filter-row">
        {['All projects', ...Array.from(new Set(projectData.map((p) => p.category)))].map((c) => (
          <button key={c} className={filter === c ? 'active' : ''} onClick={() => setFilter(c)}>
            {c}
          </button>
        ))}
      </div>
      <div className="project-grid">
        {projectData
          .filter((p) => filter === 'All projects' || p.category === filter)
          .slice(0, full ? 6 : 3)
          .map((p) => (
            <button className="project-card" key={p.name} onClick={() => setProject(p)}>
              <div className="project-image">
                <Image width={1400} height={900} src={photo(p.image)} alt={p.name} loading="lazy" />
                <span className="project-sample">SAMPLE PROJECT</span>
                <span className="circle-arrow">
                  <Icon name="diagonal" size={22} />
                </span>
              </div>
              <div className="project-meta">
                {p.category}
                <span>{p.location}</span>
              </div>
              <h3>{p.name}</h3>
            </button>
          ))}
      </div>
      <p className="sample-caption">
        Portfolio imagery and projects are illustrative demonstration content, not verified BRAOB
        work.
      </p>
    </>
  )
  const cta = (
    <section className="cta-section">
      <div>
        <div className="eyebrow">LET'S BUILD A BETTER SPACE</div>
        <h2>
          Let’s take better care
          <br />
          of your property.
        </h2>
        <p>Tell us what your property needs. We’ll help you find the right solution.</p>
      </div>
      <div className="cta-buttons">
        {button('Request a Quote', 'quote', 'btn-white')}
        {button('Get in touch', 'contact', 'btn-ghost')}
      </div>
      <svg className="cta-lines" viewBox="0 0 260 240" fill="none" aria-hidden="true">
        <path
          d="m10 240 120-110 120 110M10 180 130 70l120 110M10 120 130 10l120 110"
          stroke="currentColor"
        />
      </svg>
    </section>
  )
  const serviceIndex = Number(page.split('-')[1])
  const service = services[serviceIndex]
  if (page === 'portal') return <Portal go={go} />
  return (
    <>
      <div className="top-bar">
        <span>One company. Multiple property solutions.</span>
        <a href="tel:0765520236">
          <Icon name="phone" size={13} />
          076 552 0236
          <span className="top-divider" />
          Professional care. Personal commitment.
        </a>
      </div>
      <header className="site-header">
        <button onClick={() => go('home')} aria-label="BRAOB home">
          <Logo supplied />
        </button>
        <nav className={menu ? 'main-nav mobile-open' : 'main-nav'}>
          {[
            ['Home', 'home'],
            ['About Us', 'about'],
          ].map(([n, p]) => (
            <button key={p} className={page === p ? 'active' : ''} onClick={() => go(p)}>
              {n}
            </button>
          ))}
          <div
            className="dropdown-wrap"
            onMouseEnter={() => setDropdown(true)}
            onMouseLeave={() => setDropdown(false)}
          >
            <button
              className={page.startsWith('service') ? 'active' : ''}
              onClick={() => setDropdown(!dropdown)}
              aria-expanded={dropdown}
            >
              Our Services <Icon name="chevron" size={13} />
            </button>
            {dropdown && (
              <div className="mega-menu">
                <div className="mega-heading">
                  ONE PARTNER. EVERY PROPERTY NEED.
                  <button className="text-link" onClick={() => go('services')}>
                    All services <Icon name="arrow" size={16} />
                  </button>
                </div>
                <div className="mega-grid">
                  {services.map((s, i) => (
                    <button key={s.title} onClick={() => go(`service-${i}`)}>
                      <span className="icon-tile">
                        <Icon name={s.icon} />
                      </span>
                      <span>
                        <strong>{s.title}</strong>
                        <small>{s.short}</small>
                      </span>
                      <Icon name="arrow" size={15} />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          {[
            ['Industries', 'industries'],
            ['Projects', 'projects'],
            ['Contact Us', 'contact'],
          ].map(([n, p]) => (
            <button key={p} className={page === p ? 'active' : ''} onClick={() => go(p)}>
              {n}
            </button>
          ))}
          <button className="mobile-login" onClick={() => go('portal')}>
            Customer Login
          </button>
        </nav>
        <div className="header-actions">
          <button className="login-link" onClick={() => go('portal')}>
            <Icon name="user" size={16} />
            Customer Login
          </button>
          {button('Request a Quote', 'quote')}
          <button
            className="mobile-toggle"
            onClick={() => setMenu(!menu)}
            aria-label="Toggle navigation"
          >
            <Icon name={menu ? 'close' : 'menu'} />
          </button>
        </div>
      </header>
      <main key={page} className="page-stage">
        {page === 'home' && (
          <>
            <section className="hero">
              <Image
                width={1400}
                height={900}
                className="hero-photo"
                preload
                sizes="100vw"
                src={photo('photo-1600585154340-be6161a56a0c', 1920)}
                alt="Contemporary South African home surrounded by immaculate landscaped gardens"
              />
              <div className="hero-shade" />
              <div className="hero-content">
                <div className="hero-eyebrow">
                  <span />
                  YOUR PROPERTY. OUR PRIORITY.
                </div>
                <h1>
                  <span className="hero-line">
                    <span>Maintaining Properties.</span>
                  </span>
                  <br />
                  <span className="hero-line">
                    <span>Improving Spaces.</span>
                  </span>
                  <br />
                  <span className="hero-line hero-line-accent">
                    <span>Delivering Quality.</span>
                  </span>
                </h1>
                <p>
                  Comprehensive property care, brought together.
                  <br className="desktop-break" /> From beautiful gardens to better buildings, we
                  take care
                  <br className="desktop-break" /> of the details — so you can focus on what
                  matters.
                </p>
                <div className="hero-buttons">
                  {button('Explore Our Services', 'services', 'btn-white')}
                  {button('Request a Quotation', 'quote', 'btn-glass')}
                </div>
                <div className="hero-footnote">
                  <span className="mini-line" />
                  One Company. Multiple Property Solutions.
                </div>
              </div>
              <div className="hero-bottom">
                <span>
                  <Icon name="pin" size={16} />
                  Proudly South African. Personally invested.
                </span>
                <button
                  onClick={() =>
                    document.getElementById('intro')?.scrollIntoView({
                      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                        ? 'instant'
                        : 'smooth',
                    })
                  }
                >
                  DISCOVER BRAOB <span>↓</span>
                </button>
              </div>
              <div className="image-caption">BETTER SPACES. EVERY DAY.</div>
            </section>
            <div className="trust-strip">
              <div>
                <Icon name="building" />
                <span>Residential & Commercial</span>
              </div>
              <i />
              <div>
                <Icon name="shield" />
                <span>Professional Workmanship</span>
              </div>
              <i />
              <div>
                <Icon name="clock" />
                <span>Reliable Service Delivery</span>
              </div>
              <i />
              <div>
                <Icon name="leaf" />
                <span>One Trusted Property Partner</span>
              </div>
            </div>
            <section className="section intro-section" id="intro">
              <div className="intro-visual">
                <Image
                  width={1400}
                  height={900}
                  src={photo('photo-1600210492486-724fe5c67fb0')}
                  alt="Carefully maintained contemporary property and garden"
                  loading="lazy"
                />
                <div className="image-label">
                  <Icon name="leaf" size={26} />
                  <div>
                    Care in every detail.<small>Quality in every space.</small>
                  </div>
                </div>
                <span className="image-corner" />
              </div>
              <div className="intro-copy">
                <div className="eyebrow">
                  <span />
                  WELCOME TO BRAOB
                </div>
                <h2>
                  Your property.
                  <br />
                  Our commitment.
                </h2>
                <p>
                  Great properties don’t happen by chance. They’re cared for by people who take
                  pride in what they do.
                </p>
                <p>
                  At BRAOB (PTY) LTD, we bring together property maintenance, cleaning, landscaping,
                  security installations and building improvements — with one clear commitment: to
                  look after your space as if it were our own.
                </p>
                <div className="intro-checks">
                  <span>
                    <Icon name="check" size={16} />
                    One partner. Comprehensive solutions.
                  </span>
                  <span>
                    <Icon name="check" size={16} />
                    Care tailored to your property.
                  </span>
                </div>
                {button('Get to Know BRAOB', 'about', 'btn-outline')}
              </div>
            </section>
            <section className="section services-section">
              {sectionHeading(
                'WHAT WE DO',
                'One partner. Every property need.',
                'From everyday upkeep to meaningful improvements, our seven service divisions keep your property at its best.',
              )}
              <div className="services-topline">
                <span>COMPREHENSIVE PROPERTY SOLUTIONS</span>
                <button className="text-link" onClick={() => go('services')}>
                  Explore all services <Icon name="arrow" size={17} />
                </button>
              </div>
              {serviceCards(3)}
              <div className="more-services">
                {services.slice(3).map((s, i) => (
                  <button key={s.title} onClick={() => go(`service-${i + 3}`)}>
                    <Icon name={s.icon} size={23} />
                    <span>{s.title}</span>
                    <Icon name="diagonal" size={17} />
                  </button>
                ))}
              </div>
            </section>
            <section className="section why-section">
              <div className="why-intro">
                <div className="eyebrow">
                  <span />
                  THE BRAOB DIFFERENCE
                </div>
                <h2>
                  More than maintenance.
                  <br />A commitment
                  <br />
                  to quality.
                </h2>
                <p>
                  We’re here for the details that make all the difference. A single, dependable
                  partner for the spaces you live, work and invest in.
                </p>
                {button('Our Approach', 'about', 'btn-outline')}
              </div>
              <div className="benefit-list">
                {[
                  [
                    'Comprehensive Services',
                    'Seven specialist divisions. One seamless property solution.',
                    'grid',
                  ],
                  [
                    'Professional Workmanship',
                    'Careful planning and considered execution, down to the last detail.',
                    'tool',
                  ],
                  [
                    'Reliable Service Delivery',
                    'Clear communication and a commitment to doing what we say.',
                    'clock',
                  ],
                  [
                    'Residential & Commercial',
                    'Flexible solutions for homes, workplaces and everything in between.',
                    'building',
                  ],
                  [
                    'Customer-Focused Approach',
                    'Your property, your priorities. We start by listening.',
                    'user',
                  ],
                ].map(([t, d, i], n) => (
                  <div className="benefit" key={t}>
                    <span className="benefit-number">0{n + 1}</span>
                    <Icon name={i} size={25} />
                    <div>
                      <h3>{t}</h3>
                      <p>{d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
            <section className="section industries-section">
              {sectionHeading(
                'SPACES WE CARE FOR',
                'Every property has a purpose.',
                'Whatever your environment, we help it work better for you.',
              )}
              <div className="industry-preview">
                {industries.slice(0, 3).map((s, i) => (
                  <button onClick={() => go('industries')} key={s}>
                    <Image
                      width={1400}
                      height={900}
                      src={
                        i === 0
                          ? photo('photo-1600585154340-be6161a56a0c')
                          : photo(
                              [
                                '',
                                'photo-1497366754035-f200968a6e72',
                                'photo-1600607687939-ce8a6c25118c',
                              ][i],
                            )
                      }
                      alt={s}
                      loading="lazy"
                    />
                    <div>
                      <small>TAILORED PROPERTY CARE</small>
                      <h3>{s}</h3>
                      <Icon name="diagonal" />
                    </div>
                  </button>
                ))}
              </div>
              <button className="text-link industry-all" onClick={() => go('industries')}>
                View all industries <Icon name="arrow" />
              </button>
            </section>
            <section className="section process-section">
              <div className="center-heading">
                <div className="eyebrow">A SIMPLE PROCESS. A BETTER EXPERIENCE.</div>
                <h2>From first conversation to finishing touch.</h2>
                <p>Clear steps, considered solutions and care at every stage.</p>
              </div>
              <div className="process-grid">
                {process.map((s, i) => (
                  <div key={s}>
                    <span>
                      0{i + 1}
                      <Icon
                        name={['mail', 'building', 'document', 'calendar', 'tool', 'shield'][i]}
                        size={23}
                      />
                    </span>
                    <h3>{s}</h3>
                    <p>
                      {
                        [
                          'Tell us what your property needs.',
                          'We understand your space.',
                          'A clear, tailored proposal.',
                          'A time that works for you.',
                          'Professional care in action.',
                          'The details checked. Quality assured.',
                        ][i]
                      }
                    </p>
                  </div>
                ))}
              </div>
            </section>
            <section className="section portfolio-section">
              {sectionHeading(
                'CARE YOU CAN SEE',
                'Our work. Our commitment to quality.',
                'Explore the possibilities for your property through our illustrative project collection.',
              )}
              {projectsSection()}
              <div className="center-button">
                {button('Explore Our Portfolio', 'projects', 'btn-outline')}
              </div>
            </section>
            {cta}
          </>
        )}
        {page === 'about' && (
          <>
            <section className="inner-hero">
              <div className="eyebrow">THE PEOPLE BEHIND YOUR PROPERTY CARE</div>
              <h1>
                Building better
                <br />
                property experiences.
              </h1>
              <p>
                A considered approach. A dependable partner. A commitment to the spaces that matter
                to you.
              </p>
            </section>
            <section className="section about-intro">
              <Image
                width={1400}
                height={900}
                src={photo('photo-1600566753086-00f18fb6b3ea', 1400)}
                alt="Modern property with beautifully maintained grounds"
              />
              <div>
                <div className="eyebrow">BRAOB (PTY) LTD</div>
                <h2>
                  Your property deserves
                  <br />a committed partner.
                </h2>
                <p>
                  At BRAOB, we understand that maintaining a property requires consistency,
                  professional workmanship and reliable service delivery. We provide comprehensive
                  property solutions that help homeowners and businesses maintain attractive,
                  functional, clean and secure environments.
                </p>
                <p>
                  From routine maintenance to property improvements, our seven divisions bring a
                  coordinated approach to caring for your space.
                </p>
              </div>
            </section>
            <section className="section values-section">
              <div className="two-columns">
                <div>
                  <div className="eyebrow">OUR VISION</div>
                  <h2>
                    Better spaces.
                    <br />
                    Lasting value.
                  </h2>
                  <p>
                    To be a dependable property services partner, helping create environments that
                    people are proud to live and work in.
                  </p>
                </div>
                <div>
                  <div className="eyebrow">OUR MISSION</div>
                  <h2>
                    Practical solutions.
                    <br />
                    Professional care.
                  </h2>
                  <p>
                    To deliver comprehensive property maintenance and improvement services through
                    quality workmanship, reliable delivery and a customer-focused approach.
                  </p>
                </div>
              </div>
              <h3 className="values-title">The values behind every detail.</h3>
              <div className="value-grid">
                {[
                  'Integrity',
                  'Professionalism',
                  'Quality',
                  'Reliability',
                  'Safety',
                  'Customer Satisfaction',
                ].map((v, i) => (
                  <div key={v}>
                    <span>0{i + 1}</span>
                    <h3>{v}</h3>
                    <p>
                      {
                        [
                          'Honest advice and clear communication.',
                          'Respect for your property and your time.',
                          'Careful work and considered finishes.',
                          'Consistent care you can depend on.',
                          'A thoughtful approach to every task.',
                          'Your priorities at the heart of our work.',
                        ][i]
                      }
                    </p>
                  </div>
                ))}
              </div>
            </section>
            <section className="section">
              <div className="center-heading">
                <div className="eyebrow">OUR APPROACH</div>
                <h2>Listen. Plan. Deliver. Review.</h2>
                <p>
                  We begin by understanding your needs, assess the property, agree a clear scope and
                  deliver with care. A quality inspection closes the loop — because finishing well
                  matters.
                </p>
              </div>
            </section>
            {cta}
          </>
        )}
        {page === 'services' && (
          <>
            <section className="inner-hero">
              <div className="eyebrow">SEVEN DIVISIONS. ONE DEPENDABLE PARTNER.</div>
              <h1>
                Comprehensive
                <br />
                property solutions.
              </h1>
              <p>
                From the first impression to the finishing touch.
                <br />
                Professional care for every part of your property.
              </p>
            </section>
            <section className="section">{serviceCards()}</section>
            {cta}
          </>
        )}
        {page.startsWith('service-') && service && (
          <>
            <section className="service-hero">
              <Image
                width={1400}
                height={900}
                src={photo(service.image, 1600)}
                alt={service.title}
              />
              <div />
              <article>
                <button className="text-button" onClick={() => go('services')}>
                  ← All services
                </button>
                <div className="eyebrow">BRAOB PROPERTY SOLUTIONS</div>
                <h1>{service.title}</h1>
                <p>
                  {service.short} Professional, tailored services for the spaces that matter to you.
                </p>
                {button('Request a Quotation', 'quote', 'btn-white')}
              </article>
            </section>
            <section className="section service-detail">
              <div>
                <div className="eyebrow">CONSIDERED CARE. PRACTICAL EXPERTISE.</div>
                <h2>Taking care of every detail.</h2>
                <p>
                  Our {service.title.toLowerCase()} solutions help keep your property attractive,
                  functional and well maintained. We start by understanding your priorities and
                  assessing your space, then develop a clear scope suited to your requirements.
                </p>
                <h3>What’s included</h3>
                <div className="included-grid">
                  {service.items.map((x) => (
                    <div key={x}>
                      <Icon name="check" size={18} />
                      {x}
                    </div>
                  ))}
                </div>
                <h3>Why it makes a difference</h3>
                <p>
                  Protect the long-term value of your property, improve everyday comfort and enjoy
                  the confidence of coordinated professional care. Scope, materials and scheduling
                  are agreed before work begins.
                </p>
                <h3>Frequently asked questions</h3>
                {[
                  [
                    'Can you tailor the service to my property?',
                    'Yes. We assess your property and priorities to recommend an appropriate scope and schedule.',
                  ],
                  [
                    'Do you offer recurring maintenance?',
                    'Tell us about the frequency you need. We can discuss a maintenance plan suited to your property.',
                  ],
                  [
                    'How do I get a quotation?',
                    'Complete our secure quotation request with your property details. Supporting photographs and documents can be uploaded from your customer portal.',
                  ],
                ].map(([q, a]) => (
                  <details key={q}>
                    <summary>
                      {q}
                      <Icon name="chevron" size={17} />
                    </summary>
                    <p>{a}</p>
                  </details>
                ))}
              </div>
              <aside className="service-side">
                <Icon name={service.icon} size={36} />
                <h3>Better care starts here.</h3>
                <p>Let’s discuss the right solution for your property.</p>
                {button('Request a Quote', 'quote')}
                <a href="tel:0765520236">
                  <Icon name="phone" size={17} />
                  076 552 0236
                </a>
                <hr />
                <h4>Suitable for</h4>
                {industries.slice(0, 5).map((x) => (
                  <span key={x}>
                    <Icon name="check" size={15} />
                    {x}
                  </span>
                ))}
              </aside>
            </section>
            <section className="section services-section">
              {sectionHeading('POSSIBILITIES FOR YOUR SPACE', 'Related project inspiration.')}
              <div className="project-grid">
                {[projectData[serviceIndex % 6]].map((p) => (
                  <button className="project-card" key={p.name} onClick={() => setProject(p)}>
                    <Image width={1400} height={900} src={photo(p.image)} alt={p.name} />
                    <p className="eyebrow">SAMPLE PROJECT</p>
                    <h3>{p.name}</h3>
                  </button>
                ))}
              </div>
            </section>
            {cta}
          </>
        )}
        {page === 'industries' && (
          <>
            <section className="inner-hero">
              <div className="eyebrow">SPACES WE CARE FOR</div>
              <h1>
                Property solutions
                <br />
                across every environment.
              </h1>
              <p>Every space is different. Our commitment to looking after it stays the same.</p>
            </section>
            <section className="section industry-list">
              {industries.map((x, i) => (
                <article className={i % 2 ? 'reverse' : ''} key={x}>
                  <Image
                    width={1400}
                    height={900}
                    src={i === 0 ? photo('photo-1600585154340-be6161a56a0c') : photo(projectData[i % 6].image)}
                    alt={x}
                    loading="lazy"
                  />
                  <div>
                    <div className="eyebrow">0{i + 1} / TAILORED PROPERTY CARE</div>
                    <h2>{x}</h2>
                    <p>
                      {
                        [
                          'Keep your home beautiful, functional and secure with comprehensive care for your indoor and outdoor spaces.',
                          'Professional environments make a lasting impression. We help you maintain clean, safe and welcoming business premises.',
                          'Coordinated care for shared spaces, landscaped grounds and the details that keep communities running smoothly.',
                          'A dependable property services partner for planned maintenance, responsive repairs and portfolio improvements.',
                          'Practical solutions for demanding environments, with an emphasis on function, safety and reliable upkeep.',
                          'Fresh, well-maintained spaces that support your teams and welcome your customers.',
                          'Considered property care for the spaces that support learning, community and essential services.',
                        ][i]
                      }
                    </p>
                    {button('Discuss Your Property', 'quote', 'btn-outline')}
                  </div>
                </article>
              ))}
            </section>
            {cta}
          </>
        )}
        {page === 'projects' && (
          <>
            <section className="inner-hero">
              <div className="eyebrow">CARE YOU CAN SEE</div>
              <h1>
                Our work.
                <br />
                Our commitment to quality.
              </h1>
              <p>
                A collection of illustrative projects showing the possibilities of professional
                property care.
              </p>
              <span className="demo-pill">All projects are demonstration content</span>
            </section>
            <section className="section">{projectsSection(true)}</section>
            {cta}
          </>
        )}
        {page === 'quote' && <Quote go={go} />}
        {page === 'contact' && (
          <>
            <section className="inner-hero">
              <div className="eyebrow">LET'S START A CONVERSATION</div>
              <h1>
                Your next better space
                <br />
                starts here.
              </h1>
              <p>
                Tell us what your property needs. We’re ready to help you find the right solution.
              </p>
            </section>
            <section className="section contact-layout">
              <div>
                <div className="eyebrow">GET IN TOUCH</div>
                <h2>
                  We’d like to hear
                  <br />
                  from you.
                </h2>
                <p>
                  For quotations, service enquiries or a conversation about your property, contact
                  BRAOB.
                </p>
                <a className="contact-item" href="tel:0765520236">
                  <span className="icon-tile">
                    <Icon name="phone" />
                  </span>
                  <span>
                    <small>CALL US</small>
                    <strong>076 552 0236</strong>
                  </span>
                  <Icon name="diagonal" />
                </a>
                <div className="contact-item">
                  <span className="icon-tile">
                    <Icon name="pin" />
                  </span>
                  <span>
                    <small>FIND US</small>
                    <strong>68 Lawrence Road</strong>
                  </span>
                </div>
                <div className="contact-item">
                  <span className="icon-tile">
                    <Icon name="mail" />
                  </span>
                  <span>
                    <small>EMAIL</small>
                    <strong>To be confirmed</strong>
                  </span>
                </div>
                <p className="demo-note">Submit your enquiry securely, or telephone our team.</p>
              </div>
              <ContactForm />
            </section>
          </>
        )}
        {(page === 'privacy' || page === 'terms') && (
          <section className="section legal">
            <div className="eyebrow">BRAOB (PTY) LTD</div>
            <h1>{page === 'privacy' ? 'Privacy notice' : 'Terms & conditions'}</h1>
            <p>
              BRAOB stores the information you submit to respond to enquiries and manage requested
              property services.
            </p>
            <h3>{page === 'privacy' ? 'Your information' : 'Using our services'}</h3>
            <p>
              Contact details, property information and supporting files are stored securely and
              accessible only to authorised staff and the relevant account holder. Please provide
              only information needed for your service request.
            </p>
            <h3>Service agreements and payments</h3>
            <p>
              Service scope, availability, pricing and terms are confirmed by BRAOB before work
              begins. No online payments are processed by this website. Public portfolio samples
              remain clearly marked as illustrative.
            </p>
            <h3>Contact</h3>
            <p>
              For real service enquiries, call BRAOB (PTY) LTD on 076 552 0236. Business address: 68
              Lawrence Road. The company email address is to be confirmed.
            </p>
            <p className="demo-note">
              Production privacy and service terms should be reviewed and approved before launch.
            </p>
          </section>
        )}
      </main>
      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Logo supplied light />
            <p>
              Maintaining properties. Improving spaces.
              <br />
              Delivering quality.
            </p>
            <small>
              Your trusted partner for comprehensive
              <br />
              residential and commercial property care.
            </small>
            <div className="social-links">
              <button aria-label="Social media details" onClick={() => go('contact')}>
                f
              </button>
              <button aria-label="Professional network details" onClick={() => go('contact')}>
                in
              </button>
              <a href="tel:0765520236" aria-label="Call BRAOB">
                <Icon name="phone" size={16} />
              </a>
            </div>
          </div>
          <div>
            <h4>Explore</h4>
            {[
              ['Home', 'home'],
              ['About BRAOB', 'about'],
              ['Our Services', 'services'],
              ['Industries We Serve', 'industries'],
              ['Our Projects', 'projects'],
              ['Contact Us', 'contact'],
            ].map(([n, p]) => (
              <button key={p} onClick={() => go(p)}>
                {n}
              </button>
            ))}
          </div>
          <div>
            <h4>Our Services</h4>
            {services.map((s, i) => (
              <button key={s.title} onClick={() => go(`service-${i}`)}>
                {s.title}
              </button>
            ))}
          </div>
          <div className="footer-contact">
            <h4>Let’s Connect</h4>
            <a href="tel:0765520236">
              <Icon name="phone" size={16} />
              076 552 0236
            </a>
            <span>
              <Icon name="pin" size={16} />
              68 Lawrence Road
            </span>
            <span>
              <Icon name="mail" size={16} />
              Email: To be confirmed
            </span>
            <button className="footer-quote" onClick={() => go('quote')}>
              Request a Quotation <Icon name="diagonal" size={16} />
            </button>
            <button onClick={() => go('portal')}>Customer · Admin · Employee access</button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} BRAOB (PTY) LTD. All rights reserved.</span>
          <span>
            <button onClick={() => go('privacy')}>Privacy Policy</button>
            <button onClick={() => go('terms')}>Terms & Conditions</button>
            <span className="footer-country">SOUTH AFRICAN. PROPERTY PROUD.</span>
          </span>
        </div>
      </footer>
      {project && (
        <div className="modal-overlay" onClick={() => setProject(null)}>
          <article
            className="modal project-modal"
            role="dialog"
            aria-modal="true"
            aria-label={project.name}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setProject(null)}
              aria-label="Close project"
            >
              <Icon name="close" />
            </button>
            <Image width={1400} height={900} src={photo(project.image, 1200)} alt={project.name} />
            <div className="project-modal-body">
              <div className="eyebrow">ILLUSTRATIVE PROJECT · NOT VERIFIED COMPANY WORK</div>
              <h2>{project.name}</h2>
              <div className="project-facts">
                <span>{project.category}</span>
                <span>
                  <Icon name="pin" size={16} />
                  {project.location}
                </span>
                <span>
                  <Icon name="calendar" size={16} />
                  {project.date} · Sample date
                </span>
              </div>
              <p>
                This demonstration project illustrates a coordinated approach to{' '}
                {project.category.toLowerCase()}: an initial assessment, an agreed scope, careful
                execution and a final quality inspection.
              </p>
              <h3>The considered details</h3>
              <p>
                Thoughtfully maintained spaces, careful finishes and a clear focus on the property’s
                function and appearance. Before-and-after photographs are not available for this
                sample entry.
              </p>
              <button
                className="btn"
                onClick={() => {
                  setProject(null)
                  go('quote')
                }}
              >
                Discuss a Similar Project <Icon name="arrow" />
              </button>
            </div>
          </article>
        </div>
      )}
    </>
  )
}
