
import React, { useState, useEffect, useRef } from 'react';
import {
  Github, Linkedin, Mail, ExternalLink, Download, Menu, X, Trophy, Users, GraduationCap,
  Briefcase, ArrowRight, ArrowUpRight, Send, CheckCircle2, AlertCircle, Terminal, Globe,
  Zap, FlaskConical, BadgeCheck, Sparkles
} from 'lucide-react';
import {
  STACK_PIPELINE,
  TOOL_GROUPS,
  AFFILIATIONS,
  CONTACT_INTENTS,
  CONTACT_META,
  EXPERIENCES,
  EDUCATION_DATA,
  ACHIEVEMENTS,
  CERTIFICATIONS,
  TALKS,
  LEADERSHIP,
  PROJECTS,
  RESEARCH
} from './constants';
import { Project } from './types';
import EmbeddingSpace from './EmbeddingSpace';
import RecommenderDemo from './RecommenderDemo';
import SimilarityMatrix from './SimilarityMatrix';
import BrandIcon from './BrandIcon';
import BrowserFrame from './BrowserFrame';
import CoreIdeaDiagram from './CoreIdeaDiagram';
import TicketyDiagram from './TicketyDiagram';
import motoraShot from './project-shots/motora.jpg';
import tsoo13Shot from './project-shots/tsoo13.jpg';
import portfolioPic from './portfolio-pic.JPG';
import cvPdf from './Chukwuemeka_Olaraonye_CV.pdf';
import { initLiquidLight } from './liquidLight';
import { initTilt } from './tilt';

/* Vite needs a static import per asset, so constants.tsx carries a key and the
   bundled URL is looked up here. */
const PROJECT_SHOTS: Record<string, string> = {
  motora: motoraShot,
  tsoo13: tsoo13Shot
};

// Reveals each section as it scrolls into view.
/* Reveal-on-scroll, shared by the sections and the statements between
   them. It only ever resets when the element leaves upward, so scrolling
   back up replays it and scrolling down past it does not. */
const useReveal = <T extends HTMLElement,>() => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<T>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        } else if (entry.boundingClientRect.top > 0) {
          setIsVisible(false);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -10% 0px" }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, isVisible] as const;
};

const SectionWrapper = ({ children, id, className = "" }: { children: React.ReactNode, id: string, className?: string }) => {
  const [sectionRef, isVisible] = useReveal<HTMLElement>();

  return (
    <section
      id={id}
      ref={sectionRef}
      data-visible={isVisible ? 'true' : 'false'}
      className={`transition-all duration-1000 ease-[cubic-bezier(0.23,1,0.32,1)] scroll-mt-24 ${className} ${
        isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-16 scale-[0.97] pointer-events-none'
      }`}
    >
      {children}
    </section>
  );
};

/* Citron marker pen behind a word or two.

   Painted as a gradient on the inline box rather than an absolutely positioned
   bar: `bottom` would resolve against the line box, so a tight `leading` on a
   large heading dragged the bar up over the glyphs and it read as a
   strikethrough. A background hugs the text's own content box, so the stripe
   sits at the baseline at every size and line-height. */
/*
  One word of the headline, set against the grotesque.

  Separate from Mark rather than replacing it. Mark highlights a whole
  phrase in running body copy, where a bar is right and an italic serif
  would be wrong; this swaps a single word of a display headline, where the
  reverse is true. Two devices, two jobs.

  It carries chrome-type of its own because background-clip only clips an
  element's own background - a child inheriting transparent colour with
  nothing behind it disappears.
*/
const Accent = ({ children }: { children: React.ReactNode }) => (
  <em className="chrome-type font-accent italic font-normal tracking-normal">
    {children}
  </em>
);

/*
  One sentence, loud.

  The page used to hold a single typographic register the whole way down -
  heading, body, heading, body - so no idea was ever allowed to be bigger
  than the section it sat in. A statement takes a line that was buried in
  a paragraph and gives it a screen of its own.

  Each line here is moved rather than copied: the sentence no longer
  appears in the section it came from. A display-size restatement of
  something the reader just read is an advertisement for itself.

  It is an <aside> because it is genuinely beside the argument - the
  sections either side still make sense with it removed, which is the
  test. Alignment is a prop because flipping the second one to the right
  edge is most of what stops the two from reading as a template.
*/
const Statement = ({
  label,
  align = 'left',
  children
}: {
  label: string;
  align?: 'left' | 'right';
  children: React.ReactNode;
}) => {
  const [ref, isVisible] = useReveal<HTMLElement>();

  return (
    <aside
      ref={ref}
      data-visible={isVisible ? 'true' : 'false'}
      data-align={align}
      className="statement py-24 md:py-36"
    >
      <div className={`max-w-7xl mx-auto px-6 ${align === 'right' ? 'text-right' : ''}`}>
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-gray-500 mb-7">
          {label}
        </p>
        <p className="statement-line chrome-type font-display font-bold">{children}</p>
      </div>
    </aside>
  );
};

const Mark = ({ children }: { children: React.ReactNode }) => (
  <span
    className="bg-no-repeat px-[0.08em]"
    style={{ backgroundImage: 'linear-gradient(to top, rgba(168,216,255,0.88) 0.3em, transparent 0.3em)' }}
  >
    {/* The bar is this span's own background, so the word needs a nested fill
        of its own - it would otherwise inherit the headline's transparent
        colour with nothing clipped behind it and vanish. */}
    <span className="chrome-type">{children}</span>
  </span>
);

/*
  Where you are, in ten screens.

  The header already says which section is active; this says how far down
  the page that section sits, which the header cannot. It lives in the
  gutter - the container's own 24px of padding - so it never overlaps the
  column at any width, and it is hidden below lg where that gutter is the
  only horizontal breathing room there is.

  Links rather than decoration, because an orientation control you cannot
  use is a tease; the accessible name carries the section, since a 20px
  dash has no text of its own.
*/
const SectionRail = ({
  links,
  active,
  onJump
}: {
  links: { name: string; href: string; num: string }[];
  active: string;
  onJump: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}) => {
  const current = links.find(l => l.href.substring(1) === active);

  return (
    <nav
      aria-label="Page sections"
      className="hidden lg:block fixed left-1.5 top-1/2 -translate-y-1/2 z-40"
    >
      <ul className="flex flex-col items-center gap-3.5">
        {links.map(link => {
          const on = link.href.substring(1) === active;
          return (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={e => onJump(e, link.href)}
                aria-label={link.name}
                aria-current={on ? 'true' : undefined}
                className="group flex h-3 w-5 items-center justify-center"
              >
                <span
                  className={`block h-px transition-all duration-500 ${
                    on ? 'w-5 bg-accent-ink' : 'w-2.5 bg-white/25 group-hover:w-4 group-hover:bg-white/60'
                  }`}
                />
              </a>
            </li>
          );
        })}
      </ul>
      <p
        aria-hidden="true"
        className="mt-3.5 text-center font-mono text-[9px] text-accent-ink tabular-nums transition-opacity duration-500"
        style={{ opacity: current ? 1 : 0 }}
      >
        {current ? current.num : '00'}
      </p>
    </nav>
  );
};

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    const observer = new IntersectionObserver(
      entries => entries.forEach(entry => {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      }),
      { root: null, rootMargin: '-30% 0px -60% 0px', threshold: 0 }
    );
    ['about', 'projects', 'research', 'experience', 'skills', 'achievements', 'contact'].forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  /* The menu is a full-screen overlay, so the page behind it has to stop
     moving - without this it scrolls under the panel, which is most of why
     the mobile nav felt broken. Escape closes it, as any dialog should. */
  useEffect(() => {
    if (!isOpen) return;
    const root = document.documentElement;
    const previous = root.style.overflowY;
    root.style.overflowY = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      root.style.overflowY = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  const navLinks = [
    { name: 'About', href: '#about', num: '01', kicker: "who's writing" },
    { name: 'Projects', href: '#projects', num: '02', kicker: 'things I built' },
    { name: 'Research', href: '#research', num: '03', kicker: 'ai / machine learning' },
    { name: 'Experience', href: '#experience', num: '04', kicker: 'how I got here' },
    { name: 'Skills', href: '#skills', num: '05', kicker: 'the toolkit' },
    { name: 'Awards', href: '#achievements', num: '06', kicker: 'receipts' }
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const element = document.getElementById(href.replace('#', ''));
    if (element) {
      const offsetPosition = element.getBoundingClientRect().top + window.pageYOffset - 100;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
    setIsOpen(false);
  };

  return (
    <>
      <SectionRail links={navLinks} active={activeSection} onJump={handleNavClick} />
    <nav className={`sticky top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'bg-dark/95 md:bg-dark/85 md:backdrop-blur-xl border-b border-white/10 py-3' : 'bg-transparent py-6'}`}>
      {/* How far through the page you are. The rail in the gutter says which
          section you are in, which is not the same question - thirteen
          screens is long enough that a reader wants to know whether they are
          a third of the way down or nearly out. Decorative to a screen
          reader: the headings already carry the structure. */}
      <span className="nav-progress" aria-hidden="true" />
      <div className="relative z-50 max-w-7xl mx-auto px-6 flex justify-between items-center gap-4">
        <a
          href="#"
          onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="group shrink-0 py-1.5"
        >
          {/* The first name is dropped on narrow screens rather than the whole
              wordmark, so the surname always identifies the page. */}
          <span className="font-display text-base sm:text-lg tracking-tight whitespace-nowrap">
            <span className="hidden sm:inline font-medium text-gray-400 group-hover:text-gray-300 transition-colors">
              Chukwuemeka{' '}
            </span>
            <span className="font-bold text-white group-hover:text-brand transition-colors">
              Olaraonye
            </span>
          </span>
        </a>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-1 ml-auto">
          {navLinks.map(link => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className={`relative px-3.5 py-2 rounded-lg text-[11px] font-mono font-medium transition-all lowercase tracking-wide ${
                activeSection === link.href.substring(1)
                  ? 'text-brand bg-brand/10'
                  : 'text-gray-500 hover:text-white hover:bg-white/5'
              }`}
            >
              {link.name}
            </a>
          ))}
          <a
            href="#contact"
            onClick={(e) => handleNavClick(e, '#contact')}
            className="ml-3 inline-flex items-center gap-2.5 px-4 py-2 rounded-lg liquid chip border border-brand/45 text-white font-mono text-[12.5px] hover:border-brand transition-all active:scale-95"
          >
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-ink opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-accent-ink" />
            </span>
            say hi
          </a>
        </div>


        {/* Mobile Toggle */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          className="lg:hidden text-white p-2 relative z-50 transition-transform active:scale-90"
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Nav Overlay - an index of the page, not a list of words */}
      <div
        inert={!isOpen}
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="absolute inset-0 bg-dark/97 backdrop-blur-2xl" />
        <div className="absolute inset-0 grid-pattern opacity-30" />

        <div className="relative h-full overflow-y-auto custom-scrollbar flex flex-col px-6 pt-24 pb-8">
          <p className="font-mono text-[11px] text-brand mb-5">// menu</p>

          <nav className="flex flex-col">
            {navLinks.map((link, i) => {
              const active = activeSection === link.href.substring(1);
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={`group flex items-center gap-4 py-3.5 border-b border-white/[0.07] transition-all duration-500 ${
                    isOpen ? 'translate-x-0 opacity-100' : 'translate-x-6 opacity-0'
                  }`}
                  style={{ transitionDelay: `${i * 45}ms` }}
                >
                  <span className={`font-mono text-[11px] w-5 shrink-0 ${active ? 'text-accent-ink' : 'text-gray-600'}`}>
                    {link.num}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className={`block font-display text-2xl font-bold tracking-tight ${active ? 'text-brand' : 'text-white'}`}>
                      {link.name}
                    </span>
                    <span className="block font-mono text-[10.5px] text-gray-500 mt-0.5">{link.kicker}</span>
                  </span>
                  <ArrowUpRight size={16} className="shrink-0 text-gray-700 group-hover:text-brand transition-colors" />
                </a>
              );
            })}
          </nav>

          <div
            className={`mt-auto pt-8 transition-all duration-500 ${isOpen ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}
            style={{ transitionDelay: `${navLinks.length * 45}ms` }}
          >
            <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full liquid chip border border-white/10 text-[11px] font-mono mb-5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-ink opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-ink" />
              </span>
              <span className="text-gray-300">open to 2026 roles</span>
            </div>

            <div className="flex flex-wrap gap-2.5 mb-6">
              <a
                href={cvPdf}
                download="Chukwuemeka_Olaraonye_CV.pdf"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-brand-deep text-on-brand font-mono text-[12.5px]"
              >
                download cv <Download size={14} />
              </a>
              <a
                href="#contact"
                onClick={(e) => handleNavClick(e, '#contact')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-lg liquid chip border border-brand/45 text-white font-mono text-[12.5px]"
              >
                say hi <ArrowRight size={14} />
              </a>
            </div>

            <div className="flex items-center justify-between gap-4 pt-5 border-t border-white/[0.07]">
              <div className="flex items-center gap-4 text-[12px] font-mono text-gray-500">
                <a href="https://github.com/EmekaOlaraonye" target="_blank" rel="noopener noreferrer" className="py-2.5 hover:text-white transition-colors">github</a>
                <a href="https://www.linkedin.com/in/chukwuemeka-olaraonye/" target="_blank" rel="noopener noreferrer" className="py-2.5 hover:text-white transition-colors">linkedin</a>
                <a href="mailto:olaraonyemeka@gmail.com" className="py-2.5 hover:text-white transition-colors">email</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
    </>
  );
};

const STRATEGY_SCENARIOS = [
  {
    id: 'recsys',
    label: 'recommendations',
    challenge: 'A catalogue keeps growing, but the same handful of items get surfaced and the long tail never sells.',
    approach: 'Model implicit signals rather than ratings, learn the user-item interaction instead of assuming an inner product, and evaluate on top-N ranking, not RMSE.',
    stack: 'Neural collaborative filtering · embeddings · HR@K / NDCG@K',
    check: 'Measure against a matrix factorization baseline before believing the gain.'
  },
  {
    id: 'data',
    label: 'decision data',
    challenge: 'Teams have numbers everywhere and still argue about what is actually happening.',
    approach: 'Fix the definition of each metric at the point of capture, then build the smallest dashboard that answers the decision people keep re-litigating.',
    stack: 'Python · Pandas · SQL · Power BI',
    check: 'A dashboard nobody opens twice is a dashboard that answered the wrong question.'
  },
  {
    id: 'platform',
    label: 'trust boundaries',
    challenge: 'A product needs mobile and web clients fast, but those clients cannot be trusted with privileged operations.',
    approach: 'Push authorization to a service that clients cannot bypass, declare response schemas per route, and strip sensitive fields before they can ever leave.',
    stack: 'Fastify · Firebase Auth custom claims · Cloud Run',
    check: 'If the client can grant itself a role, the model is decorative.'
  }
] as const;

/* The facts an employer needs inside five seconds, in scan order. */
/*
  Age, computed rather than written down, so it cannot go stale - a hardcoded
  number is wrong from the next birthday onward and nobody ever remembers to
  change it.

  Only the age is shown, not the date. On a CV sent to a named employer a full
  date of birth is ordinary; on a public page indexed by search engines it is
  a piece of identity material sitting next to a full name and a city, and it
  buys nothing the age does not.

  Leave DATE_OF_BIRTH empty and the row simply does not render.
*/
const DATE_OF_BIRTH = '2004-02-20';

const yearsSince = (iso: string) => {
  const born = new Date(`${iso}T00:00:00`);
  const now = new Date();
  const age = now.getFullYear() - born.getFullYear();
  const beforeBirthday =
    now.getMonth() < born.getMonth() ||
    (now.getMonth() === born.getMonth() && now.getDate() < born.getDate());
  return beforeBirthday ? age - 1 : age;
};

const AT_A_GLANCE: [string, React.ReactNode][] = [
  ['role', <>MSc Computer Science researcher &middot; Teaching Assistant, BIUST</>],
  ['focus', <>Recommender systems &mdash; neural collaborative filtering for e-commerce</>],
  ['building', <>Tickety, a ticketing backend on Cloud Run &middot; Motora, a used-car marketplace</>],
  [
    'stack',
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1.5">
      {/* PyTorch in place of Firestore: the first line of this list says
          researcher, and the stack under it named nothing anyone would
          train a model with. Firestore is still in the Serve stage, where
          it belongs. */}
      {['Python', 'PyTorch', 'TypeScript', 'React', 'Node.js', 'Fastify', 'Docker'].map(t => (
        <span key={t} className="inline-flex items-center gap-1.5">
          <BrandIcon name={t} size={13} />
          {t}
        </span>
      ))}
    </span>
  ],
  ...(DATE_OF_BIRTH
    ? ([['age', <>{yearsSince(DATE_OF_BIRTH)}</>]] as [string, React.ReactNode][])
    : []),
  ['based', <>Gaborone, Botswana &middot; open to remote</>],
  ['available', <>2026 roles &amp; research collaborations</>]
];

const Hero = () => (
  <section id="hero" className="relative min-h-[88vh] flex items-center pt-10 pb-16 overflow-hidden">
    <div className="absolute inset-0 grid-pattern opacity-40" />
    <div className="absolute inset-0 glow-mesh" />
    <div className="scanline" />

    <div className="relative max-w-7xl mx-auto px-6 w-full">
      <div className="hero-rise">
        <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full liquid chip border border-white/10 text-[11px] font-mono mb-7">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-ink opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-ink" />
            </span>
            <span className="text-gray-300">open to 2026 roles &amp; research collabs</span>
          </div>

        {/* The name carries the hero, the way kagisosec.com does it: one word
            solid, one in outline, overlapping so they read as a single mark.
            It is the h1 because on a portfolio the person is the page. */}
        <h1 className="font-display font-bold mb-9">
          <span className="name-solid chrome-type">Chukwuemeka</span>
          <span className="name-outline">Olaraonye</span>
        </h1>

        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-start">
          <div className="z-10">
          {/* Rendered immediately - a typewriter here cost ~2.3s of a visitor's
              first five seconds before the main claim could even be read. */}
          <p className="chrome-type font-display text-3xl md:text-[2.15rem] font-bold leading-[1.05] tracking-tight mb-5">
            I build systems that <Accent>learn</Accent>.
          </p>

          <p className="text-gray-300 text-base md:text-lg leading-relaxed mb-8 max-w-xl">
            <span className="text-white font-semibold">Chukwuemeka Olaraonye</span> &mdash; MSc Computer Science
            researcher in recommender systems, and a full-stack engineer who ships the backends and interfaces
            that put models in front of real users.
          </p>

          <div className="flex flex-wrap gap-3 mb-6">
            <a
              href={cvPdf}
              download="Chukwuemeka_Olaraonye_CV.pdf"
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-lg bg-brand-deep text-on-brand font-mono text-[13px] hover:shadow-[0_8px_30px_rgba(122,169,218,0.38)] hover:-translate-y-0.5 transition-all group"
            >
              download cv <Download size={15} className="group-hover:translate-y-0.5 transition-transform" />
            </a>
            <a
              href="#projects"
              onClick={(e) => {
                e.preventDefault();
                const el = document.getElementById('projects');
                if (el) window.scrollTo({ top: el.offsetTop - 90, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-2.5 px-5 py-3 rounded-lg liquid chip border border-white/15 text-white font-mono text-[13px] hover:border-white/35 transition-all group"
            >
              see my work <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[12px] font-mono text-gray-500">
            <a href="https://github.com/EmekaOlaraonye" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-2.5 hover:text-white transition-colors">
              <Github size={14} /> github
            </a>
            <a href="https://www.linkedin.com/in/chukwuemeka-olaraonye/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-2.5 hover:text-white transition-colors">
              <Linkedin size={14} /> linkedin
            </a>
            <a href="mailto:olaraonyemeka@gmail.com" className="inline-flex items-center gap-1.5 py-2.5 hover:text-white transition-colors">
              <Mail size={14} /> olaraonyemeka@gmail.com
            </a>
          </div>
        </div>

        {/* Right: the facts, scannable without reading a sentence */}
        <div className="z-10">
          <div className="rounded-3xl liquid feature border border-white/10 overflow-hidden">
            <div className="flex items-center gap-2 px-6 py-3.5 border-b border-white/10 bg-surface-accent">
              <Zap size={13} className="text-accent-ink" />
              <span className="text-[11px] font-mono text-gray-400">at a glance</span>
            </div>
            <dl className="divide-y divide-white/[0.07]">
              {AT_A_GLANCE.map(([label, value]) => (
                <div key={label} className="grid grid-cols-1 sm:grid-cols-[84px_1fr] gap-0.5 sm:gap-4 px-5 sm:px-6 py-3.5">
                  <dt className="text-[11px] font-mono text-gray-500 sm:pt-0.5">{label}</dt>
                  <dd className="text-[13.5px] text-gray-300 leading-relaxed">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        </div>
      </div>
    </div>
  </section>
);

/* "How I approach a problem", compact. This used to occupy a fifth of the
   hero, where it competed with the facts an employer needs first. */
const ApproachConsole = () => {
  const [scenarioId, setScenarioId] = useState<(typeof STRATEGY_SCENARIOS)[number]['id']>('recsys');
  const active = STRATEGY_SCENARIOS.find(i => i.id === scenarioId) ?? STRATEGY_SCENARIOS[0];

  return (
    <div className="rounded-3xl pane border border-white/10 overflow-hidden h-full flex flex-col">
      <div className="flex items-center gap-2 px-5 py-3 border-b border-white/10">
        <Terminal size={13} className="text-accent-ink" />
        <span className="text-[11px] font-mono text-gray-400">how I approach a problem</span>
      </div>
      <div className="p-5 flex-1">
        <div className="flex flex-wrap gap-1.5 mb-4">
          {STRATEGY_SCENARIOS.map(o => (
            <button
              key={o.id}
              onClick={() => setScenarioId(o.id)}
              className={`px-3 py-2.5 rounded-md text-[11px] font-mono transition-all ${
                scenarioId === o.id
                  ? 'bg-brand-deep text-on-brand'
                  : 'bg-dark border border-white/10 text-gray-500 hover:text-white'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <p className="text-[13px] text-gray-400 leading-relaxed mb-3">{active.challenge}</p>
        <p className="text-[13px] text-gray-300 leading-relaxed mb-3">{active.approach}</p>
        <p className="text-[11px] font-mono text-accent-ink">{active.stack}</p>
      </div>
    </div>
  );
};

/* Replaces the scrolling tech ticker that used to sit here. It names places
   rather than numbers on purpose: the GPA and award figures are already tiles
   in the About section, so repeating them here said nothing new. */
const AffiliationsBar = () => (
  <div className="border-y border-white/10 bg-surface/40">
    <div className="max-w-7xl mx-auto px-6">
      <div className="flex flex-wrap items-center gap-x-7 gap-y-4 py-4">
        <span className="font-mono text-[10.5px] text-brand whitespace-nowrap">// where the work happened</span>
        {AFFILIATIONS.map((org, i) => (
          <React.Fragment key={org.name}>
            {i > 0 && <span className="hidden sm:block h-8 w-px bg-white/10" aria-hidden="true" />}
            <div className="flex flex-col gap-0.5">
              <span className="font-display font-bold text-[13.5px] text-white leading-tight">{org.name}</span>
              <span className="font-mono text-[9.5px] text-gray-500">{org.role}</span>
            </div>
          </React.Fragment>
        ))}
      </div>
    </div>
  </div>
);

/*
  Every section heading used to render at exactly 48px/700, which meant the
  research - the thing that actually separates this person from another
  graduate - was typographically indistinguishable from the awards list.
  Three tiers instead, so the page has an argument about what matters:

    pillar   the work and the research, the two things worth reading
    base     the opening statement
    support  the material that backs them up

  Size is the obvious lever; the quieter one is the meta row above the
  title, which tightens as the tier drops so a support heading reads as a
  different class of thing rather than just a smaller version of a pillar.
*/
type HeadingTier = 'pillar' | 'base' | 'support';

const HEADING_TIERS: Record<HeadingTier, { title: string; rule: string; gap: string; sub: string }> = {
  pillar: {
    title: 'text-5xl md:text-6xl lg:text-[4.25rem]',
    rule: 'w-16',
    gap: 'mb-5',
    sub: 'text-lg md:text-xl'
  },
  base: {
    title: 'text-4xl md:text-5xl',
    rule: 'w-10',
    gap: 'mb-4',
    sub: 'text-lg'
  },
  support: {
    title: 'text-[1.75rem] md:text-[2.125rem]',
    rule: 'w-6',
    gap: 'mb-3',
    sub: 'text-base'
  }
};

const SectionHeading = ({
  num,
  title,
  subtitle,
  kicker,
  tier = 'base'
}: {
  num: string;
  title: string;
  subtitle?: string;
  kicker?: string;
  tier?: HeadingTier;
}) => {
  const t = HEADING_TIERS[tier];
  return (
    <div className={tier === 'support' ? 'mb-7' : 'mb-10'}>
      <div className={`flex items-center gap-4 ${t.gap}`}>
        <span className="font-mono text-sm text-accent-ink font-medium">{num}</span>
        <span className={`${t.rule} h-px bg-white/20`} />
      </div>
      <h2 className={`font-display ${t.title} font-bold mb-4 tracking-tight text-white leading-[1.02]`}>
        {title}
        {kicker && (
          <span className="ml-3 md:ml-4 font-mono text-[10px] md:text-[11px] font-normal tracking-[0.2em] uppercase text-gray-500 align-baseline whitespace-nowrap">
            {kicker}
          </span>
        )}
      </h2>
      {subtitle && <p className={`text-gray-400 max-w-2xl ${t.sub} leading-relaxed`}>{subtitle}</p>}
    </div>
  );
};

/*
  Section 06 used to carry three different treatments side by side - Awards
  as a bare timeline, Certifications as glass cards, Leadership as hairline
  dividers - which read as unresolved rather than deliberate, and put the
  weakest content (two online courses) in the heaviest boxes. One ledger
  treatment for all three, so the column that matters is the one with the
  best entries rather than the one with the most shadow.
*/
/* Two letters in a chrome square, standing where kagisosec puts the
   issuer's logo. Infnova, MCW Global and BIUST are not in Simple Icons and
   I will not draw an approximation of someone's trademark, so these are
   initials - which is a stand-in that says so, rather than a fake that
   does not. Awards carry their year instead; they have no issuer. */
const RowMark = ({ text }: { text: string }) => (
  <span
    aria-hidden="true"
    className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg pane chip border border-white/10 font-mono text-[10px] text-gray-400"
  >
    {text}
  </span>
);

const initials = (source: string) =>
  source
    .replace(/[^A-Za-z ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join('') || '·';

const Receipt = ({
  meta,
  aside,
  title,
  description,
  badge,
  details,
  mark,
  href
}: {
  meta: string;
  aside?: string;
  title: string;
  description: string;
  badge?: string;
  details?: string[];
  mark?: string;
  href?: string;
  /* This project has no @types/react, so TypeScript's fallback JSX typing
     does not know `key` is reserved and rejects it on a custom component.
     React strips it before props are passed, so declaring it is only to
     satisfy the checker. */
  key?: string | number;
}) => (
  <li className="py-5 group flex gap-3.5">
    {mark && <RowMark text={mark} />}
    <div className="min-w-0 flex-1">
    <div className="flex items-baseline gap-2.5 mb-1.5">
      <span className="font-mono text-[10.5px] text-accent-ink">{meta}</span>
      {badge && (
        <span className="font-mono text-[9px] text-brand border border-brand/25 bg-brand/10 px-1.5 py-0.5 rounded-full">
          {badge}
        </span>
      )}
      {aside && <span className="font-mono text-[10px] text-gray-600 ml-auto shrink-0">{aside}</span>}
    </div>
    <h4 className="font-display font-bold text-white leading-snug mb-1.5 group-hover:text-brand transition-colors">
      {title}
    </h4>
    <p className="text-gray-400 text-[13.5px] leading-relaxed">{description}</p>
    {details && (
      <ul className="mt-3 space-y-1.5">
        {details.map(d => (
          <li key={d} className="text-gray-500 text-[12.5px] leading-relaxed flex gap-2.5">
            <span className="text-accent-ink font-mono shrink-0">-</span> {d}
          </li>
        ))}
      </ul>
    )}
    {/* Only where a credential can actually be checked. An affordance that
        goes nowhere is worse than none. */}
    {href && (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 py-1 font-mono text-[10px] tracking-[0.18em] uppercase text-gray-400 hover:text-accent-ink transition-colors"
      >
        view <ArrowUpRight size={12} />
      </a>
    )}
    </div>
  </li>
);

const ReceiptColumn = ({
  icon,
  title,
  children
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) => (
  <div>
    <div className="flex items-center gap-2.5 mb-5">
      <span className="text-accent-ink">{icon}</span>
      <h3 className="font-display text-lg font-bold text-white">{title}</h3>
    </div>
    <ol className="border-t border-white/10 divide-y divide-white/10">{children}</ol>
  </div>
);

const App = () => {
  const [formStatus, setFormStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [intent, setIntent] = useState<(typeof CONTACT_INTENTS)[number]>('a role');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // The pointer light and the backdrop's hue travel. Outside React's tree
  // entirely - it writes two custom properties on <html> and one on the
  // ambient layer, and touches no component state.
  useEffect(() => initLiquidLight(), []);
  useEffect(() => initTilt(), []);

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedProject(null);
    };

    if (selectedProject) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [selectedProject]);

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormStatus('loading');

    const form = e.currentTarget;
    const formData = new FormData(form);
    const senderEmail = formData.get('email');
    if (typeof senderEmail === 'string') {
      formData.append('_replyto', senderEmail);
    }
    formData.append('_subject', `Portfolio — ${intent}`);
    formData.append('reaching out about', intent);
    formData.append('_template', 'table');
    formData.append('_captcha', 'false');

    try {
      const response = await fetch("https://formsubmit.co/ajax/olaraonyemeka@gmail.com", {
        method: "POST",
        body: formData,
        headers: { 'Accept': 'application/json' }
      });

      if (response.ok) {
        setFormStatus('success');
        form.reset();
        setTimeout(() => setFormStatus('idle'), 5000);
      } else {
        setFormStatus('error');
      }
    } catch (err) {
      setFormStatus('error');
    }
  };

  return (
    <div className="text-white selection:bg-accent/40 selection:text-white relative z-10">
      <Header />

      <main id="main" className="relative z-10">
        <Hero />
        <AffiliationsBar />

        {/* ============ ABOUT (bento) ============ */}
        <SectionWrapper id="about" className="py-16 max-w-7xl mx-auto px-6">
          <SectionHeading
            num="01"
            kicker="who's writing"
            title="Researcher by day, shipper by night."
          />

          <div className="stagger grid md:grid-cols-3 lg:grid-cols-4 gap-5 auto-rows-[minmax(0,auto)]">
            {/* Portrait */}
            <div className="md:col-span-1 lg:row-span-2 relative rounded-3xl overflow-hidden bg-surface border border-white/10 aspect-[4/5] md:aspect-auto md:min-h-[340px] group">
              <img
                src={portfolioPic}
                alt="Chukwuemeka Olaraonye"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-[46%_24%] absolute inset-0 group-hover:scale-105 transition-transform duration-[1.2s]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="font-mono text-[10px] text-accent-ink mb-1">// palapye, botswana</p>
                <p className="font-display font-bold text-white text-lg leading-tight">
                  &ldquo;Be the change that you want to see in the world.&rdquo;
                </p>
              </div>
            </div>

            {/* Intro */}
            <div className="md:col-span-2 lg:col-span-2 rounded-3xl pane border border-white/10 p-7 md:p-8">
              <p className="text-gray-300 leading-relaxed mb-4">
                I&rsquo;m an <span className="text-white font-semibold">MSc Computer Science researcher</span> at BIUST, working on
                what a learned interaction function recovers that classical matrix factorization throws away.
              </p>
              <p className="text-gray-400 leading-relaxed">
                The other half is shipping — a Fastify authorization service on Cloud Run, a TypeScript marketplace where no
                component knows where its data comes from.
              </p>
            </div>

            {/* How I approach a problem */}
            <div className="md:col-span-3 lg:col-span-1 lg:row-span-2">
              <ApproachConsole />
            </div>

            {/* Stats */}
            <div className="md:col-span-2 lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-5">
            <div className="rounded-3xl bg-brand-deep p-5 sm:p-6 flex flex-col justify-between gap-2 sm:gap-0 sm:min-h-[140px]">
              <span className="font-mono text-[10px] text-on-brand">bsc gpa</span>
              <div className="flex items-baseline gap-3 sm:block">
                <div className="font-display text-3xl sm:text-4xl font-bold text-on-brand tracking-tight">4.42</div>
                <div className="font-mono text-[11px] text-on-brand sm:mt-1">out of 5.00 · first class</div>
              </div>
            </div>

            <div className="rounded-3xl bg-accent p-5 sm:p-6 flex flex-col justify-between gap-2 sm:gap-0 sm:min-h-[140px]">
              <span className="font-mono text-[10px] text-on-accent/70">final year project</span>
              <div className="flex items-baseline gap-3 sm:block">
                <div className="font-display text-3xl sm:text-4xl font-bold text-on-accent tracking-tight">1st</div>
                <div className="font-mono text-[11px] text-on-accent/70 sm:mt-1">best in department</div>
              </div>
            </div>

            <div className="rounded-3xl bg-surface-accent border border-white/10 p-5 sm:p-6 flex flex-col justify-between gap-2 sm:gap-0 sm:min-h-[140px]">
              <span className="font-mono text-[10px] text-gray-500">teaching since</span>
              <div className="flex items-baseline gap-3 sm:block">
                <div className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">2024</div>
                <div className="font-mono text-[11px] text-gray-500 sm:mt-1">TA · BIUST</div>
              </div>
            </div>
            </div>
          </div>
        </SectionWrapper>

        <Statement label="the through-line">
          Machine learning that <Accent>survives</Accent> contact with production.
        </Statement>

        {/* ============ PROJECTS (staggered rows) ============ */}
        {/*
          The band that balances the page.

          Laid out as a contact sheet the tonal rhythm was bottom-heavy:
          the first eight screens were one unbroken dark run and the light
          only started two thirds down, so the page alternated eventually
          rather than alternating. Inverting the work puts light at roughly
          a quarter, two thirds and four fifths of the scroll.

          This section can take it because nothing in it is painted in
          literal colours - the cards are .pane rather than .liquid so no
          backdrop-filter is involved, and the architecture diagram is drawn
          in token classes (fill-dark, stroke-brand/50), so it re-themes
          itself rather than needing a second palette.
        */}
        <SectionWrapper id="projects" className="invert-band py-20">
          <div className="max-w-7xl mx-auto px-6">
          <SectionHeading
            num="02"
            tier="pillar"
            kicker="things I built"
            title="Selected work."
            subtitle="Three projects and the decisions behind them. Every link goes to real code."
          />

          <div className="stagger space-y-6">
            {PROJECTS.map((project, i) => (
              <div
                key={project.title}
                className={`group relative rounded-[2rem] border border-white/10 pane feature overflow-hidden transition-all duration-500 hover:border-brand/40 hover:shadow-[0_24px_60px_rgba(0,0,0,0.25)] ${
                  i % 2 === 1 ? 'lg:ml-12' : 'lg:mr-12'
                }`}
              >
                <div className="grid lg:grid-cols-[1fr_370px] gap-7 lg:gap-8 p-7 md:p-8 items-start">
                  {/* Visual: a screenshot where there is an interface, the
                      architecture where there is not. Ordered first on phones
                      so the work is the first thing seen. */}
                  {/* The tilt lives on the visual, not on the card. Tipping
                      the whole card meant re-filtering every glass surface
                      inside it each frame - measured at 4.5fps of a 25fps
                      budget - and a backdrop-filter in a moving, preserve-3d
                      subtree cannot be cached. The screenshot and the diagram
                      are the only things here with no glass in them, so they
                      are the only things that can turn cheaply, and they are
                      where the eye already is. */}
                  <div data-tilt className="order-first lg:order-last">
                    {project.image ? (
                      <BrowserFrame host={project.demo ? new URL(project.demo).host : undefined}>
                        <img
                          src={PROJECT_SHOTS[project.image]}
                          alt={`${project.title} interface`}
                          width={1000}
                          height={625}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-auto group-hover:scale-[1.03] transition-transform duration-700"
                        />
                      </BrowserFrame>
                    ) : (
                      /* Tickety has no interface to show - it is an API - so the
                         architecture stands in, and a browser frame around a
                         diagram would be claiming something that is not true. */
                      <div className="rounded-xl overflow-hidden border border-white/10 bg-dark p-3">
                        <TicketyDiagram />
                      </div>
                    )}
                  </div>

                  <div className="flex gap-5 md:gap-6 min-w-0">
                  {/* Big index. Decorative: the order is already carried by the
                      sequence and the title, and at 10% opacity this is texture,
                      not text - so it is hidden rather than announced. */}
                  <div aria-hidden="true" className="font-display text-4xl md:text-5xl font-bold text-white/10 leading-none select-none shrink-0 group-hover:text-brand/30 transition-colors duration-500">
                    0{i + 1}
                  </div>

                  {/* Body */}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5 mb-4">
                      {project.tags.map(tag => (
                        <span key={tag} className="px-3 py-1 bg-brand/10 border border-brand/20 text-brand text-[10px] font-mono rounded-full">
                          {tag}
                        </span>
                      ))}
                      <span className="text-[11px] font-mono text-gray-500">{project.year}</span>
                    </div>

                    <h3 className="font-display text-2xl md:text-3xl font-bold mb-3 text-white group-hover:text-brand transition-colors tracking-tight">
                      {project.title}
                    </h3>
                    <p className="text-gray-400 leading-relaxed mb-4 max-w-2xl">{project.description}</p>

                    <p className="text-sm text-gray-300 leading-relaxed mb-5 max-w-2xl border-l-2 border-accent-ink pl-4">
                      {project.impact}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {project.stack.map(tech => (
                        <span key={tech} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md pane quiet border border-white/10 text-[10px] font-mono text-gray-400">
                          <BrandIcon name={tech} size={12} />
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-6">
                      <button
                        onClick={() => setSelectedProject(project)}
                        /* accent-ink, not accent: the ink tokens are the ones
                           defined to stay readable in both polarities. Plain
                           accent is a pale blue, which is right as a fill on
                           dark and invisible as text on a band's white card. */
                        className="inline-flex items-center gap-2 py-2 -my-2 text-accent-ink text-sm font-bold hover:gap-3.5 transition-all"
                      >
                        Read the case study <ArrowRight size={15} />
                      </button>
                      {project.repo && (
                        <a href={project.repo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 py-2.5 text-gray-400 hover:text-white text-[12px] font-mono transition-colors">
                          <Github size={14} /> code
                        </a>
                      )}
                      {project.demo && (
                        <a href={project.demo} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 py-2.5 text-gray-400 hover:text-accent-ink text-[12px] font-mono transition-colors">
                          <ExternalLink size={14} /> live site
                        </a>
                      )}
                    </div>
                  </div>

                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <a
              href="https://github.com/EmekaOlaraonye"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl border border-white/15 liquid chip hover:border-accent text-gray-300 hover:text-white transition-all text-sm font-mono group"
            >
              <Github size={16} /> more on github
              <ArrowUpRight size={15} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
            </a>
          </div>
          </div>
        </SectionWrapper>

        {/* ============ RESEARCH ============ */}
        <SectionWrapper id="research" className="py-16 relative overflow-hidden">
          <div className="absolute inset-0 grid-pattern opacity-25 pointer-events-none" />
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            <SectionHeading
              num="03"
              tier="pillar"
              kicker="ai / machine learning"
              title="The research."
              subtitle="My MSc work sits on recommender systems — on what a model learns once you stop assuming how a person and an item combine."
            />

            <div className="grid lg:grid-cols-[1.45fr_1fr] gap-6 items-start">
              <div className="rounded-[2rem] pane feature border border-white/10 p-7 md:p-9 relative overflow-hidden group hover:border-brand/40 transition-colors duration-500">
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-brand/20 rounded-full blur-[100px] opacity-70 group-hover:opacity-100 transition-opacity duration-1000" />
                <div className="relative z-10">
                  <div className="flex flex-wrap items-center gap-3 mb-7">
                    <span className="inline-flex items-center gap-2 text-[10px] font-mono text-brand border border-brand/30 bg-brand/10 px-3 py-1.5 rounded-full">
                      <FlaskConical size={12} /> {RESEARCH.status}
                    </span>
                    <span className="text-[10px] font-mono text-gray-500">{RESEARCH.field}</span>
                  </div>

                  <h3 className="font-display text-xl md:text-2xl font-bold text-white leading-[1.2] tracking-tight mb-7">
                    {RESEARCH.title}
                  </h3>

                  <div className="grid sm:grid-cols-3 gap-6">
                    <div className="border-l-2 border-accent-ink pl-4">
                      <p className="text-[10px] font-mono text-accent-ink mb-2">// the question</p>
                      <p className="text-[13.5px] text-gray-300 leading-relaxed">{RESEARCH.question}</p>
                    </div>
                    <div className="border-l-2 border-white/15 pl-4">
                      <p className="text-[10px] font-mono text-gray-500 mb-2">// the approach</p>
                      <p className="text-[13.5px] text-gray-400 leading-relaxed">{RESEARCH.approach}</p>
                    </div>
                    <div className="border-l-2 border-white/15 pl-4">
                      <p className="text-[10px] font-mono text-gray-500 mb-2">// why it matters</p>
                      <p className="text-[13.5px] text-gray-400 leading-relaxed">{RESEARCH.why}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="rounded-[2rem] pane border border-white/10 p-7">
                  <p className="text-[11px] font-mono text-gray-500 mb-4">// the core idea, in one picture</p>

                  <CoreIdeaDiagram />
                </div>

                <div className="rounded-[2rem] pane quiet border border-white/10 p-6">
                  <p className="text-[11px] font-mono text-gray-500 mb-3.5">// methods &amp; tooling</p>
                  <div className="flex flex-wrap gap-1.5">
                    {/* The list mixes methods with the frameworks they are
                        carried out in, so the frameworks get their marks here
                        the same as anywhere else; the methods have no logo and
                        BrandIcon renders nothing for them. */}
                    {RESEARCH.methods.map(m => (
                      /* bg-surface, not bg-brand/10: a ground that is 90%
                         transparent lets the starfield through, and an 11px
                         label over the brightest star measured 4.18. An
                         opaque surface gives the blue something to sit on. */
                      <span key={m} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-brand/25 text-accent-ink text-[11px] font-mono">
                        <BrandIcon name={m} size={12} />
                        {m}
                      </span>
                    ))}
                  </div>
                </div>

              </div>
            </div>

            {/* The one element that leaves the gutter. Ten screens all sharing
                a single column width reads as one long scroll; letting the
                demo run edge to edge breaks that at the midpoint of the page,
                and it is the right thing to promote - it is the only part a
                visitor can actually operate. */}
            <div className="bleed mt-14 pane feature border-y border-white/10 py-12 md:py-16">
              <div className="max-w-7xl mx-auto px-6">
                <EmbeddingSpace />
                <hr className="my-14 md:my-16 border-0 border-t border-white/10" />
                <SimilarityMatrix />
                <hr className="my-14 md:my-16 border-0 border-t border-white/10" />
                <RecommenderDemo />
              </div>
            </div>
          </div>
        </SectionWrapper>

        {/* ============ EXPERIENCE + EDUCATION ============ */}
        <Statement label="the stake" align="right">
          A recommender decides what a million people <Accent>see next</Accent>.
        </Statement>

        <SectionWrapper id="experience" className="invert-band py-20 relative">
          <div className="max-w-7xl mx-auto px-6">
            <SectionHeading num="04" tier="support" kicker="how I got here" title="The path so far." />

            <div className="grid lg:grid-cols-2 gap-12">
              <div>
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2.5 bg-brand/10 rounded-xl text-brand">
                    <Briefcase size={22} />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">Experience</h3>
                </div>
                <div className="space-y-9">
                  {EXPERIENCES.map((exp, idx) => (
                    <div key={idx} className="relative pl-10 border-l-2 border-white/10 group">
                      <div className="absolute top-1 left-[-9px] w-4 h-4 bg-dark border-[3px] border-brand rounded-full group-hover:border-accent group-hover:scale-125 transition-all" />
                      <div className="font-mono text-xs text-accent-ink mb-2">{exp.period}</div>
                      <h4 className="font-display text-xl font-bold text-white mb-1.5 group-hover:text-brand transition-colors">{exp.role}</h4>
                      <div className="text-gray-500 text-sm mb-5 flex items-center gap-2">
                        <Globe size={13} /> {exp.company}
                      </div>
                      <ul className="space-y-3">
                        {exp.description.map((item, i) => (
                          <li key={i} className="text-gray-400 text-sm leading-relaxed flex gap-3">
                            <span className="text-accent-ink font-mono shrink-0">→</span> {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2.5 bg-brand/10 rounded-xl text-brand">
                    <GraduationCap size={22} />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">Education</h3>
                </div>
                <div className="space-y-5">
                  {EDUCATION_DATA.map((edu, idx) => (
                    <div key={idx} className="p-6 rounded-3xl pane quiet border border-white/10 hover:border-brand/40 transition-all duration-300 group">
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-4">
                        <h4 className="font-display text-xl font-bold text-white group-hover:text-brand transition-colors leading-tight">{edu.degree}</h4>
                        <span className="px-3 py-1 bg-white/5 text-gray-500 text-[10px] font-mono rounded-full border border-white/10 shrink-0">{edu.period}</span>
                      </div>
                      <p className="text-gray-500 text-sm mb-4">{edu.institution}</p>
                      {edu.gpa && (
                        <div className="inline-flex items-center gap-2 text-accent-ink font-mono text-sm mb-4 py-1.5 px-3 bg-accent/10 rounded-lg border border-accent/25">
                          <Trophy size={14} /> GPA {edu.gpa}
                        </div>
                      )}
                      <p className="text-gray-400 text-sm leading-relaxed">{edu.details}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </SectionWrapper>

        {/* ============ SKILLS (pipeline) ============ */}
        {/* overflow-x-clip, not overflow-hidden: `hidden` makes this element a
            scroll container, and a sticky child cannot stick inside one. The
            clip is still needed so nothing here widens the page. */}
        <SectionWrapper id="skills" className="py-16 relative overflow-x-clip">
          <div className="max-w-7xl mx-auto px-6 relative z-10">
            {/*
              The one section that is not a column of cards.

              Everything else on this page is a heading with blocks under
              it at one width. Here the heading stays put in a narrow rail
              while the stack scrolls past it, so the two halves move at
              different rates and the section has depth rather than only
              order. It is also the densest thing on the page by design -
              a toolkit is a list, and setting a list as fourteen separate
              rounded boxes makes it look longer than it is and harder to
              scan than it should be.
            */}
            {/* No items-start here: it would collapse the rail's grid cell to
                the height of the heading, and a sticky element can only travel
                as far as its own containing block goes. The cell has to stretch
                to the ledger's height for the rail to stay pinned through it. */}
            <div className="grid lg:grid-cols-[minmax(0,17rem)_1fr] gap-10 lg:gap-16">
              {/* The sticky element is the inner div, not the grid cell. A
                  sticky box travels inside its containing block, so if the
                  cell itself is sticky it has exactly nowhere to go: stretched
                  it fills the row, and with self-start it is the row. The cell
                  stretches, and the heading slides within it. */}
              <div>
                <div className="lg:sticky lg:top-28">
                  <SectionHeading
                    num="05"
                    tier="support"
                    kicker="the toolkit"
                    title="What I reach for."
                  />
                  <p className="text-[13.5px] text-gray-500 leading-relaxed -mt-2">
                    Laid out as the path a model actually takes to reach a user &mdash; which is the
                    order I tend to work in.
                  </p>
                </div>
              </div>

              {/* The stages are rows on a spine, not cards. The marks line
                  up in a column of their own at this density, which is the
                  point: you can see the whole stack at once. */}
              <div className="stagger min-w-0">
                <ol className="border-t border-white/10">
                  {STACK_PIPELINE.map(stage => (
                    <li
                      key={stage.name}
                      className={`relative grid grid-cols-[2.75rem_1fr] gap-x-4 py-6 border-b border-white/10 ${
                        stage.highlight ? 'bg-accent/[0.04]' : ''
                      }`}
                    >
                      {/* The spine. It replaces the arrows the stages used to
                          sit between, and unlike them it survives the wrap to
                          a single column on a phone. */}
                      <span
                        aria-hidden="true"
                        className={`absolute left-[1.3rem] top-0 bottom-0 w-px ${
                          stage.highlight ? 'bg-accent/50' : 'bg-white/10'
                        }`}
                      />
                      <div className="relative">
                        <span
                          className={`relative z-10 block w-[2.1rem] text-center font-mono text-[10px] py-1 rounded-full border ${
                            stage.highlight
                              ? 'text-accent-ink border-accent/45 bg-dark'
                              : 'text-gray-600 border-white/12 bg-dark'
                          }`}
                        >
                          {stage.num}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-3">
                          <h3 className="font-display text-[1.05rem] font-bold text-white leading-tight">
                            {stage.name}
                          </h3>
                          <p className="text-[12px] text-gray-500 leading-snug min-w-0">{stage.what}</p>
                        </div>
                        <div className="flex flex-wrap gap-x-5 gap-y-2">
                          {stage.tools.map(tool => (
                            <span
                              key={tool}
                              className="inline-flex items-center gap-1.5 text-[11.5px] font-mono text-gray-400"
                            >
                              <BrandIcon name={tool} />
                              {tool}
                            </span>
                          ))}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-9 grid sm:grid-cols-2 gap-x-10 gap-y-6">
                  {TOOL_GROUPS.map(group => (
                    <div key={group.label}>
                      <p className="font-mono text-[11px] text-accent-ink mb-2.5">// {group.label}</p>
                      <div className="flex flex-wrap gap-x-5 gap-y-2">
                        {group.items.map(item => (
                          <span
                            key={item}
                            className="inline-flex items-center gap-1.5 text-[11.5px] font-mono text-gray-400"
                          >
                            <BrandIcon name={item} />
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </SectionWrapper>

        {/* ============ AWARDS / CERTS / LEADERSHIP ============ */}
        <SectionWrapper id="achievements" className="invert-band py-20">
          <div className="max-w-7xl mx-auto px-6">
          <SectionHeading num="06" tier="support" kicker="receipts" title="Wins & community." />

          <div className="stagger grid md:grid-cols-3 gap-x-10 gap-y-12 items-start">
            <ReceiptColumn icon={<Trophy size={18} />} title="Awards">
              {ACHIEVEMENTS.map((award, i) => (
                <Receipt key={i} mark={`’${award.year.slice(-2)}`} meta={award.year} title={award.title} description={award.description} />
              ))}
            </ReceiptColumn>

            <ReceiptColumn icon={<BadgeCheck size={18} />} title="Certifications">
              {CERTIFICATIONS.map((cert, i) => (
                <Receipt
                  key={i}
                  mark={initials(cert.issuer)}
                  href={cert.url}
                  meta={cert.issuer}
                  badge={cert.status}
                  aside={cert.date}
                  title={cert.title}
                  description={cert.description}
                  details={cert.details}
                />
              ))}
            </ReceiptColumn>

            <ReceiptColumn icon={<Users size={18} />} title="Leadership">
              {LEADERSHIP.map((item, i) => (
                <Receipt key={i} mark={initials(item.organization)} meta={item.organization} title={item.role} description={item.description} />
              ))}
              {TALKS.map(talk => (
                <Receipt
                  key={talk.title}
                  mark={initials(talk.venue)}
                  meta="// speaking"
                  aside={talk.date}
                  title={talk.title}
                  description={talk.venue}
                />
              ))}
            </ReceiptColumn>
          </div>
          </div>
        </SectionWrapper>

        {/* ============ CONTACT ============ */}
        <SectionWrapper id="contact" className="py-20 max-w-7xl mx-auto px-6">
          <div className="mb-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/15 border border-accent/30 rounded-full text-accent-ink text-[11px] font-mono mb-6">
              <Sparkles size={13} /> open to opportunities
            </div>
            <h2 className="chrome-type font-display text-5xl md:text-6xl font-bold tracking-tight mb-5 leading-[1.02]">
              Let&rsquo;s build <Accent>something</Accent>.
            </h2>
            <p className="text-gray-400 text-lg leading-relaxed">
              Hiring, collaborating on research, or want to argue about recommender systems? Pick what it is about
              and I will know how to read it.
            </p>
          </div>

          <div className="grid lg:grid-cols-[1.25fr_0.9fr] gap-5">
            {/* the form */}
            <div className="pane feature p-7 md:p-9 rounded-[2rem] border border-white/10">
              {formStatus === 'success' ? (
                <div className="py-16 flex flex-col items-center gap-6 text-center">
                  <div className="w-20 h-20 bg-accent/15 rounded-full flex items-center justify-center text-accent-ink border border-accent/30">
                    <CheckCircle2 size={40} />
                  </div>
                  <h3 className="font-display text-3xl font-bold text-white">Message sent</h3>
                  <p className="text-gray-400 max-w-md mx-auto leading-relaxed">
                    Thanks for reaching out &mdash; it&rsquo;s on its way to olaraonyemeka@gmail.com. I&rsquo;ll get back to you shortly.
                  </p>
                  <button
                    onClick={() => setFormStatus('idle')}
                    className="mt-2 px-8 py-3 bg-brand/10 text-brand border border-brand/25 font-bold rounded-xl hover:bg-brand-deep hover:text-on-brand transition-all text-sm"
                  >
                    Send another
                  </button>
                </div>
              ) : (
                <form className="space-y-6 text-left" onSubmit={handleFormSubmit}>
                  <fieldset>
                    <legend className="font-mono text-[11px] text-gray-500 mb-3">// I&rsquo;m reaching out about</legend>
                    <div className="flex flex-wrap gap-2">
                      {CONTACT_INTENTS.map(option => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setIntent(option)}
                          aria-pressed={intent === option}
                          className={`px-3.5 py-2.5 rounded-lg text-[12.5px] font-mono border transition-all ${
                            intent === option
                              ? 'bg-brand-deep text-on-brand border-brand'
                              : 'pane chip border-white/10 text-gray-400 hover:text-white hover:border-white/30'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <div className="grid sm:grid-cols-2 gap-5">
                    <div className="space-y-2.5">
                      <label htmlFor="name" className="font-mono text-[11px] text-gray-500 block">your name</label>
                      <input
                        required
                        id="name"
                        name="name"
                        type="text"
                        placeholder="Jane Doe"
                        className="w-full px-5 py-3.5 well border border-white/10 rounded-2xl text-white placeholder:text-gray-500 focus:outline-none focus:border-brand/60"
                      />
                    </div>
                    <div className="space-y-2.5">
                      <label htmlFor="email" className="font-mono text-[11px] text-gray-500 block">email address</label>
                      <input
                        required
                        id="email"
                        name="email"
                        type="email"
                        placeholder="jane@company.com"
                        className="w-full px-5 py-3.5 well border border-white/10 rounded-2xl text-white placeholder:text-gray-500 focus:outline-none focus:border-brand/60"
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <label htmlFor="message" className="font-mono text-[11px] text-gray-500 block">message</label>
                    <textarea
                      required
                      id="message"
                      name="message"
                      rows={5}
                      placeholder="Tell me what you have in mind..."
                      className="w-full px-5 py-3.5 well border border-white/10 rounded-2xl text-white placeholder:text-gray-500 focus:outline-none focus:border-brand/60 resize-none"
                    />
                  </div>

                  {formStatus === 'error' && (
                    <div className="p-4 bg-red-500/10 border border-red-500/25 rounded-xl flex items-center gap-3 text-red-400 text-sm">
                      <AlertCircle size={20} className="shrink-0" />
                      <span>Something went wrong sending that. Please try again, or reach me directly on LinkedIn or by email.</span>
                    </div>
                  )}

                  <button
                    disabled={formStatus === 'loading'}
                    className={`inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-brand-deep text-on-brand font-mono text-[13px] transition-all active:scale-95 ${
                      formStatus === 'loading' ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-[0_8px_30px_rgba(122,169,218,0.42)]'
                    }`}
                  >
                    {formStatus === 'loading' ? (
                      <>
                        <div className="w-4 h-4 border-2 border-on-brand/30 border-t-on-brand rounded-full animate-spin" />
                        sending...
                      </>
                    ) : (
                      <>send message <Send size={15} /></>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* what a sender wants to know before writing */}
            <div className="pane p-7 md:p-8 rounded-[2rem] border border-white/10 flex flex-col">
              <p className="font-mono text-[11px] text-gray-500 mb-4">// before you write</p>

              <dl className="divide-y divide-white/[0.07]">
                {CONTACT_META.map(row => (
                  <div key={row.key} className="grid grid-cols-1 sm:grid-cols-[76px_1fr] gap-0.5 sm:gap-4 py-3.5">
                    <dt className="font-mono text-[10.5px] text-gray-500 sm:pt-0.5">{row.key}</dt>
                    <dd className="text-[13.5px] text-gray-300 leading-relaxed">{row.value}</dd>
                  </div>
                ))}

                <div className="grid grid-cols-1 sm:grid-cols-[76px_1fr] gap-0.5 sm:gap-4 py-3.5">
                  <dt className="font-mono text-[10.5px] text-gray-500 sm:pt-0.5">cv</dt>
                  <dd>
                    <a
                      href={cvPdf}
                      download="Chukwuemeka_Olaraonye_CV.pdf"
                      className="inline-flex items-center gap-2 py-2.5 text-[13px] font-mono text-brand hover:text-white transition-colors"
                    >
                      download pdf <Download size={13} />
                    </a>
                  </dd>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-[76px_1fr] gap-0.5 sm:gap-4 py-3.5">
                  <dt className="font-mono text-[10.5px] text-gray-500 sm:pt-0.5">elsewhere</dt>
                  <dd className="flex flex-wrap items-center gap-4 text-[13px] font-mono">
                    <a href="https://github.com/EmekaOlaraonye" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-2.5 text-gray-400 hover:text-white transition-colors">
                      <Github size={13} /> github
                    </a>
                    <a href="https://www.linkedin.com/in/chukwuemeka-olaraonye/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-2.5 text-gray-400 hover:text-white transition-colors">
                      <Linkedin size={13} /> linkedin
                    </a>
                  </dd>
                </div>
              </dl>

              <a
                href="mailto:olaraonyemeka@gmail.com"
                className="mt-auto pt-6 group"
              >
                <span className="font-mono text-[10.5px] text-gray-500 block mb-2">or just email me</span>
                <span className="inline-flex items-center gap-2.5 w-full px-4 py-3.5 rounded-lg bg-dark border border-brand/40 text-white font-mono text-[13px] group-hover:border-brand group-hover:bg-brand/10 transition-all">
                  <Mail size={14} className="text-brand shrink-0" />
                  <span className="truncate">olaraonyemeka@gmail.com</span>
                </span>
              </a>
            </div>
          </div>
        </SectionWrapper>
      </main>

      {/* ============ CASE STUDY MODAL ============ */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-[70] bg-dark/92 backdrop-blur-md flex items-center justify-center px-4 py-8"
          onClick={() => setSelectedProject(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedProject.title} case study`}
        >
          <div
            className="w-full max-w-3xl max-h-[88vh] overflow-y-auto custom-scrollbar liquid border border-white/10 rounded-[2rem] p-8 md:p-11 relative shadow-[0_24px_80px_rgba(0,0,0,0.5)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedProject(null)}
              className="absolute top-5 right-5 p-2 rounded-full bg-dark border border-white/10 text-gray-500 hover:text-white hover:border-white/30 transition-colors"
              aria-label="Close case study"
            >
              <X size={16} />
            </button>

            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="text-[10px] font-mono text-accent-ink border border-accent/30 bg-accent/10 px-3 py-1.5 rounded-full">
                case study
              </span>
              <span className="text-[11px] font-mono text-gray-500">{selectedProject.year}</span>
            </div>

            <h3 className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight mb-7">{selectedProject.title}</h3>

            <div className="flex flex-wrap gap-2 mb-9">
              {selectedProject.stack.map(tech => (
                <span key={tech} className="px-3 py-1.5 rounded-lg bg-dark border border-white/10 text-[11px] font-mono text-gray-400">
                  {tech}
                </span>
              ))}
            </div>

            <div className="space-y-6">
              {([
                ['the problem', selectedProject.problem],
                ['the constraint', selectedProject.constraint],
                ['the key decision', selectedProject.decision],
                ['the outcome', selectedProject.impact]
              ] as const).map(([label, body]) => (
                <div key={label} className="border-l-2 border-white/15 pl-5">
                  <p className="text-[10px] font-mono text-accent-ink mb-2">// {label}</p>
                  <p className="text-gray-300 text-sm leading-relaxed">{body}</p>
                </div>
              ))}
            </div>

            <div className="mt-9 rounded-2xl border border-white/10 bg-dark/60 p-6">
              <p className="text-[10px] font-mono text-gray-500 mb-4">// engineering highlights</p>
              <ul className="space-y-3">
                {selectedProject.highlights.map(h => (
                  <li key={h} className="flex gap-3 text-sm text-gray-400 leading-relaxed">
                    <CheckCircle2 size={15} className="text-accent-ink shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-9 flex flex-wrap gap-4">
              {selectedProject.repo && (
                <a
                  href={selectedProject.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-brand-deep text-on-brand font-bold rounded-xl hover:shadow-[0_8px_30px_rgba(122,169,218,0.38)] transition-all inline-flex items-center gap-2"
                >
                  View the code <Github size={15} />
                </a>
              )}
              {selectedProject.demo && (
                <a
                  href={selectedProject.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 border-2 border-accent/50 text-accent-ink font-bold rounded-xl hover:bg-accent/10 transition-all inline-flex items-center gap-2"
                >
                  Live site <ExternalLink size={15} />
                </a>
              )}
              <button
                onClick={() => setSelectedProject(null)}
                className="px-6 py-3 border border-white/10 text-gray-400 hover:text-white hover:border-white/30 rounded-xl transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ FOOTER ============ */}
      <footer className="py-16 border-t border-white/10 relative overflow-hidden bg-dark">
        <div className="absolute inset-0 grid-pattern opacity-10" />
        <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
          <div>
            <div className="mb-3">
              <span className="font-display text-lg tracking-tight">
                <span className="font-medium text-gray-500">Chukwuemeka </span>
                <span className="font-bold text-white">Olaraonye</span>
              </span>
            </div>
            <p className="text-gray-500 text-xs font-mono">
              msc researcher · recommender systems · gaborone, botswana
            </p>
          </div>
          <div className="text-center md:text-right">
            <p className="text-gray-500 text-xs font-mono mb-1.5">
              &copy; {new Date().getFullYear()} — built with react, typescript &amp; tailwind
            </p>
            <p className="text-gray-600 text-[11px] font-mono">
              <Terminal size={11} className="inline mr-1.5 -mt-0.5" />
              designed &amp; coded from scratch
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
