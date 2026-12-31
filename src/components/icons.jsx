// One place for every icon on the site (SVG, no emoji).
// UI icons: lucide-react (only imported icons are bundled). Tech logos: ./logos.js.
// Icons are sized to 1em, so they follow the surrounding font-size.
import {
  LayoutGrid, Clapperboard, Sparkles, User, MessageCircle, FileText, Menu, X, Check, Mail, Grid3x3, Users,
  Pin, ArrowUpRight, Code, Play, Pause, ChevronLeft, ChevronRight, ChevronsRight, Ellipsis, Heart, Share2,
  Monitor, Database, Rocket, Palette, Layers, Cpu, CircleDot, ArrowDown, ArrowRight, ArrowUp, ArrowLeft,
  MapPin, GraduationCap, Briefcase, CircleHelp, Handshake, SquarePen, Smile, Download, Plus, RefreshCw,
  ExternalLink, ImagePlus, Trash2, Eye, Pencil, LogOut, Inbox, FolderKanban, Wrench, Copy, Bot, Send,
  Sun, Moon,
} from 'lucide-react'
import { LOGOS } from './logos'

const em = (C) => {
  const Icon = ({ strokeWidth = 2, ...props }) => <C size="1em" strokeWidth={strokeWidth} {...props} />
  Icon.displayName = C.displayName
  return Icon
}

const brand = (icon) => {
  const Icon = (props) => (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden {...props}>
      <path d={icon.path} />
    </svg>
  )
  Icon.displayName = icon.title
  return Icon
}

export const I = {
  // navigation
  projects: em(LayoutGrid),
  sun: em(Sun),
  moon: em(Moon),
  cases: em(Clapperboard),
  skills: em(Sparkles),
  about: em(User),
  messages: em(MessageCircle),
  resume: em(FileText),
  menu: em(Menu),
  close: em(X),
  grid: em(Grid3x3),
  collabs: em(Users),
  // actions
  live: em(ArrowUpRight),
  code: em(Code),
  play: em(Play),
  pause: em(Pause),
  prev: em(ChevronLeft),
  next: em(ChevronRight),
  nextCase: em(ChevronsRight),
  more: em(Ellipsis),
  heart: em(Heart),
  share: em(Share2),
  send: em(Send),
  comment: em(MessageCircle),
  download: em(Download),
  copy: em(Copy),
  external: em(ExternalLink),
  // misc
  check: em(Check),
  pin: em(Pin),
  mail: em(Mail),
  location: em(MapPin),
  school: em(GraduationCap),
  work: em(Briefcase),
  question: em(CircleHelp),
  handshake: em(Handshake),
  compose: em(SquarePen),
  smile: em(Smile),
  arrowDown: em(ArrowDown),
  arrowRight: em(ArrowRight),
  arrowUp: em(ArrowUp),
  arrowLeft: em(ArrowLeft),
  plus: em(Plus),
  refresh: em(RefreshCw),
  image: em(ImagePlus),
  trash: em(Trash2),
  eye: em(Eye),
  edit: em(Pencil),
  logout: em(LogOut),
  inbox: em(Inbox),
  folder: em(FolderKanban),
  bot: em(Bot),
}

// Skill highlights: `icon` in src/data/skills.js is one of these keys
export const skillIcons = {
  react: brand(LOGOS.react),
  supabase: brand(LOGOS.supabase),
  node: brand(LOGOS.node),
  vercel: brand(LOGOS.vercel),
  github: brand(LOGOS.github),
  ai: I.skills,
  services: I.work,
}

export function SkillIcon({ name, ...props }) {
  const C = skillIcons[name] || I.skills
  return <C {...props} />
}

// Build-note icons in the project post, chosen by the note's label
const NOTE_ICONS = {
  frontend: em(Monitor),
  backend: em(Database),
  deploy: em(Rocket),
  features: I.skills,
  feature: I.skills,
  design: em(Palette),
  look: em(Palette),
  stack: em(Layers),
  core: em(Cpu),
  team: I.collabs,
  admin: em(Wrench),
  content: I.resume,
}
const DefaultNote = em(CircleDot)

export function NoteIcon({ label = '', ...props }) {
  const C = NOTE_ICONS[label.toLowerCase()] || DefaultNote
  return <C {...props} />
}
