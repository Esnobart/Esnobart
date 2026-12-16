import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import profile from './data/profile.json'
import projects from './data/projects.json'
import upcoming from './data/upcoming.json'
import web from './data/web.json'
import ElementDemo from './ElementDemo'
import './style.css'

const sections = { home: 'Home', about: 'About', skills: 'Tech stack', projects: 'Projects', upcoming: 'Upcoming', web: 'Web & bots' }

const paths = {
  back: 'M20 12H4m7-7-7 7 7 7',
  next: 'M4 12h16m-7-7 7 7-7 7',
  down: 'M12 4v16m-7-7 7 7 7-7',
  up: 'M12 20V4m-7 7 7-7 7 7',
  external: 'M5 19 19 5M6 5h13v13',
  mail: 'M2 5h20v14H2zM2 5l10 8L22 5',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  folder: 'M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'M5 5l14 14M19 5 5 19',
  game: 'M8 6h8q4 0 5 5l1 6q0 5-5 0l-2-2H9l-2 2q-5 5-5 0l1-6q1-5 5-5ZM6 11h4m-2-2v4m7-1h.2m2-2h.2',
  code: 'M6 7l-5 5 5 5m12-10 5 5-5 5M15 3 9 21'
}

function Icon({ name }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
}

function GitHub() {
  return <a className="github" href={profile.github} target="_blank" rel="noreferrer">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.8 11.8 0 0 0-3.73 23c.6.11.82-.26.82-.58v-2.2c-3.33.72-4.03-1.41-4.03-1.41-.55-1.38-1.33-1.75-1.33-1.75-1.09-.74.08-.73.08-.73 1.2.09 1.84 1.24 1.84 1.24 1.07 1.83 2.8 1.3 3.48.99.11-.77.42-1.3.76-1.6-2.66-.3-5.46-1.33-5.46-5.91 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.29-1.23 3.29-1.23.66 1.66.25 2.88.13 3.18.77.84 1.23 1.91 1.23 3.22 0 4.6-2.8 5.61-5.47 5.91.43.37.81 1.1.81 2.22v3.24c0 .32.22.7.83.58A11.8 11.8 0 0 0 12 .5Z"/>
    </svg>
    GitHub <Icon name="external" />
  </a>
}

function Header({ project }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(project ? (web.includes(project) ? 'web' : 'projects') : 'home')
  useEffect(() => {
    if (project) return
    function update() {
      const target = location.hash.slice(1)
      const visible = Object.keys(sections).filter(id => {
        const bounds = document.getElementById(id).getBoundingClientRect()
        return bounds.top < innerHeight && bounds.bottom > 80
      })
      if (window.scrollY < 10) setActive('home')
      else if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2) setActive('web')
      else if (visible.includes(target) && target !== 'home') setActive(target)
      else setActive(visible.find(id => id !== 'home') || 'home')
    }
    update()
    window.addEventListener('scroll', update)
    window.addEventListener('hashchange', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('hashchange', update)
    }
  }, [])
  return <header onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
    <div className="wrap bar" onClick={e => { if (e.target.closest('a')) setOpen(false) }}>
      <a href={project ? './#home' : '#home'} className="brand"><img src="./ghost.svg" alt="" width="35" />{profile.alias}</a>
      <nav className={open ? 'open' : ''} id="nav">
        {Object.entries(sections).map(([id, label]) =>
          <a key={id} href={(project ? './#' : '#') + id} aria-current={active === id ? 'location' : undefined}>{label}</a>)}
      </nav>
      <GitHub />
      <button aria-controls="nav" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
        <Icon name={open ? 'close' : 'menu'} />
      </button>
    </div>
  </header>
}

function Hero() {
  return <section id="home">
    <div className="city" aria-hidden="true" />
    <div className="wrap intro">
      <div className="contacts">
        <span><Icon name="pin" />{profile.location}</span>
        <a href={'mailto:' + profile.email}><Icon name="mail" />{profile.email}</a>
      </div>
      <h1>{profile.name}<span>.</span></h1>
      <div className="role">{profile.role}</div>
      <p>{profile.intro}</p>
      <div className="actions">
        <a className="primary" href="#about">About me <Icon name="down" /></a>
        <a href="#projects"><Icon name="folder" /> Projects</a>
      </div>
    </div>
  </section>
}

function Tags({ items }) {
  return <ul>{items.map(tool => <li key={tool}>{tool}</li>)}</ul>
}

function SourceLinks({ project, detailed = false }) {
  const sources = project.sources ?? (project.sourceUrl ? [{
    label: detailed ? 'View source on GitHub' : 'Source code',
    url: project.sourceUrl
  }] : [])
  return sources.map(({ label, url }) =>
    <a key={url} className={detailed && !project.url ? 'primary' : undefined}
      href={url} target="_blank" rel="noreferrer" aria-label={project.title + ' – ' + label + ' (GitHub)'}>
      {label} <Icon name="external" />
    </a>)
}

function ProjectCard({ project }) {
  const { title, type, icon, description, tools, slug, image, url } = project
  return <article>
    {image && <img loading="lazy" src={image} alt="" />}
    <div className="project-heading">
      {project.logo && <img className="project-logo" src={project.logo} alt="" />}
      {icon && <svg width="36" height="36" aria-hidden="true">
        <use href={'./project-icons.svg#' + icon} />
      </svg>}
      <div>
        {type && <div className="project-type">{type}</div>}
        <h3>{title}</h3>
      </div>
    </div>
    <div className="project-description">
      {project.status && <p className="project-status">{project.status}</p>}
      <p>{description}</p>
    </div>
    <Tags items={tools} />
    <div className="project-links">
      <a href={'?project=' + slug} aria-label={'View project: ' + title}>View project <Icon name="next" /></a>
      <SourceLinks project={project} />
      {url && <a href={url} target="_blank" rel="noreferrer">{project.linkLabel || 'Visit site'} <Icon name="external" /></a>}
    </div>
  </article>
}

function ProjectPage({ project }) {
  const { title, type, tools, description, details, facts, contributions, gameplay, credits, cover, image, url } = project
  return <main className="wrap project-page" id="top">
    <a className="back-link" href={web.includes(project) ? './#web' : './#projects'}><Icon name="back" /> {web.includes(project) ? 'Web & bots' : 'All projects'}</a>
    <section className="project-hero">
      <div>
        <div className="eyebrow">{type}</div>
        <h1>{title}<span>.</span></h1>
        {project.status && <p className="project-status">{project.status}</p>}
        <p>{description}</p>
        <Tags items={tools} />
        {(url || project.sourceUrl || project.sources?.length > 0) && <div className="actions">
          {url && <a className="primary" href={url} target="_blank" rel="noreferrer">
            {project.linkLabel || 'Visit site'} <Icon name="external" />
          </a>}
          <SourceLinks project={project} detailed />
        </div>}
      </div>
      {project.logo ? <img className="project-logo" src={project.logo} alt="" /> :
        project.demo === 'elements' ? <ElementDemo /> : project.video ? <video controls playsInline preload="none" poster={project.poster}
        src={project.video} aria-label={project.videoLabel || title}>
        <a href={project.video}>Download the driving highlight</a>
      </video> : cover || image ? <img
        src={cover || image}
        alt={project.imageAlt || ''}
        onError={event => {
          const img = event.currentTarget
          if (project.fallbackCover && img.getAttribute('src') !== project.fallbackCover) {
            img.src = project.fallbackCover
          }
        }}
      /> :
        project.icon && <svg className="project-symbol" aria-hidden="true">
          <use href={'./project-icons.svg#' + project.icon} />
        </svg>}
    </section>
    {facts && <dl className="facts">{facts.map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
    <div className="project-body">
      {details && <section>
        <h2>{project.detailsHeading || (gameplay ? 'The game' : 'Technical details')}</h2>
        <p>{details}</p>
        {project.overview && <p>{project.overview}</p>}
        {gameplay && <p>{gameplay}</p>}
      </section>}
      {contributions && <section>
        <h2>My contribution</h2>
        {contributions.map(item => <div key={item.title}>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </div>)}
      </section>}
    </div>
    {credits && <p className="credits">{credits}</p>}
  </main>
}

function UpcomingProjects() {
  return <section className="wrap" id="upcoming">
    <h2>Upcoming projects</h2>
    <div className="timeline">
      {upcoming.map(({ title, period, description }) => <div key={title}>
        <div className="period">{period}</div>
        <h3>{title}</h3>
        {description && <p>{description}</p>}
      </div>)}
    </div>
  </section>
}

function App() {
  const slug = new URLSearchParams(window.location.search).get('project')
  const project = [...projects, ...web].find(item => item.slug === slug)
  return <>
    <title>{project ? project.title + ' | ' + profile.name : profile.name + ' - ' + profile.role}</title>
    <meta name="description" content={project?.description || profile.intro} />
    <Header project={project} />
    {project ? <ProjectPage project={project} /> : <main>
      <Hero />
      <div className="wrap details">
        <section id="about">
          <h2>About me</h2>
          {profile.about.map(line => <p key={line}>{line}</p>)}
        </section>
        <section id="skills">
          <h2>Tech stack</h2>
          {profile.skills.map(skill => <div className="skill" key={skill.title}>
            <h3><Icon name={skill.icon} />{skill.title}</h3>
            <Tags items={skill.tools} />
          </div>)}
        </section>
      </div>
      <section id="projects" className="wrap">
        <h2>Projects</h2>
        {projects.length ? <div className="grid">{projects.map(project =>
          <ProjectCard key={project.title} project={project} />)}</div> :
          <div className="empty"><Icon name="folder" /><p>Projects coming soon. In the meantime, you can explore my code on GitHub.</p><GitHub /></div>}
      </section>
      <UpcomingProjects />
      <section id="web" className="wrap">
        <h2>Web &amp; bots</h2>
        <div className="grid">{web.map(item =>
          <ProjectCard key={item.slug} project={item} />)}</div>
      </section>
    </main>}
    <footer><div className="wrap">© {new Date().getFullYear()} {profile.name}<a href={project ? "#top" : "#home"}>Back to top <Icon name="up" /></a></div></footer>
  </>
}

createRoot(document.getElementById('root')).render(<App />)
