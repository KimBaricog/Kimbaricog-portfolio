// Everything about you that isn't a project. Edit freely.
export const profile = {
  name: 'Kim Baricog',
  initials: 'KB',
  avatar: '', // put a photo in /public (e.g. "/me.jpg") to replace the KB initials
  handle: 'kimbaricog.dev',
  domain: 'kimbaricog.online',
  role: 'Web Developer',
  school: 'BS Computer Science @ Caraga State University',
  schoolShort: 'BS CS @ Caraga State University',
  bio: [
    'I build fast, clean web apps with React, Supabase & Node.',
    'Shipping student tools, club sites & community platforms.',
  ],
  email: 'kimbaricog4@gmail.com',
  location: 'Philippines',
  timezone: 'GMT+8',
  years: 2,
  coreTools: 5,
  availability: 'available for projects',
  replies: 'replies within a day',
  github: '', // e.g. "https://github.com/yourname"
  resumePdf: '', // optional: put resume.pdf in /public and set "/resume.pdf"

  about: {
    statement: ["I'm a CS student who ", 'ships real things', ' — apps students use, and sites for clubs and community services.'],
    paragraph:
      'I work mostly in React with Supabase and Node.js, and deploy on Vercel. I care about clean interfaces that load fast and are easy for the people running them to update. I also use AI tools like Claude and Codex to move faster without cutting corners.',
    now: [
      { k: 'BUILDING', title: 'CSULends', text: 'Campus lending app, in testing with students' },
      { k: 'STUDYING', title: 'BS Computer Science', text: 'Caraga State University' },
      { k: 'OPEN TO', title: 'Freelance work', text: 'Websites, web apps and redesigns' },
    ],
    steps: [
      { title: 'Discovery chat', text: "We talk through what you need, who it's for and your timeline." },
      { title: 'Quote & kickoff', text: 'Clear scope and price. Work starts with a 50% deposit.' },
      { title: 'Build & review', text: 'You see progress on a live preview link and give feedback as we go.' },
      { title: 'Launch & handoff', text: 'Deployed, tested, and handed over with the remaining balance.' },
    ],
    timeline: [
      { when: 'NOW', title: 'Freelancing + CSULends', text: 'Taking client work while testing CSULends with students.', on: true },
      { when: '2026', title: 'Client & community sites', text: 'Tonaldo FC redesign and the Upliving prototype.' },
      { when: '2026', title: 'Student Tools Hub', text: 'Group final project for ITE 10.' },
      { when: '~2024', title: 'Started building for the web', text: 'Picked up React and never stopped.' },
    ],
    tools: ['React', 'Supabase', 'Node.js', 'Vercel', 'GitHub', 'Vite', 'HTML / CSS', 'JavaScript', 'Claude & Codex'],
  },

  resume: {
    roleLine: 'WEB DEVELOPER · REACT / SUPABASE / NODE',
    summary:
      'Web developer with 2 years of experience building React apps and websites, currently studying BS Computer Science at Caraga State University. Builds full-stack apps with Supabase and Node.js and deploys on Vercel. Available for freelance projects.',
    skills: ['React', 'JavaScript', 'Supabase', 'Node.js', 'Vite', 'HTML / CSS', 'Vercel', 'Git / GitHub', 'Claude & Codex'],
    education: { title: 'BS Computer Science', lines: ['Caraga State University', 'In progress'] },
    experience: { title: 'Freelance Web Developer', lines: ['Independent · Present'] },
  },

  // Contact form options (₱ amounts are examples — change to your real ranges)
  budgets: ['Under ₱15k', '₱15k – ₱30k', '₱30k – ₱60k', '₱60k+', 'Not sure yet'],
  timelines: ['Under 1 month', '1 – 2 months', '2 – 3 months', 'Flexible'],
}
