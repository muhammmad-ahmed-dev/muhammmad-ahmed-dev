// The words on the cards. Numbers, SHAs, dates and stars are filled in from GitHub at build time.

export const USER = 'muhammmad-ahmed-dev';

export const hero = {
  first: 'MUHAMMAD',
  name: 'AHMED',
  role: 'full-stack developer & systems tinkerer',
  lines: ['shopify · next.js · blazor · flutter', 'c++ · python · c# · x86 asm under the hood'],
  location: 'islamabad, pakistan',
  school: 'cs @ air university',
  host: 'ahmed@islamabad',
  service: 'cipherhall.service',
  serviceNote: 'red team vs blue team',
};

// about card = a git log over these repos. Each line gets that repo's latest SHA and date,
// newest first, so whatever was pushed last sits at HEAD.
export const log = [
  { repo: 'Cipher_Hall', as: 'cipherhall', msg: 'hands-on cybersecurity courses, red team vs blue team' },
  { repo: 'elevate-ui', as: 'elevate-ui', msg: 'closed-loop visual feedback that refines a UI pass by pass' },
  { repo: 'cerberus', as: 'cerberus', msg: 'crawl, inject, map CVEs, export a PDF audit report' },
  { repo: 'MasmGen-LabMaster', as: 'masmgen', msg: 'plain english in, runnable MASM / Irvine32 labs out' },
  { repo: 'NanoOS-v3', as: 'nanoos-v3', msg: 'a 32-bit OS from the bootloader up, in x86 assembly' },
  { repo: 'ratekaropk', as: 'ratekaropk', msg: 'market rates for 45+ freelance skills in pakistan' },
  { repo: 'DevScopeAI', as: 'devscopeai', msg: 'static analysis, secret scanning and git forensics' },
  { repo: 'Edu-Verse', as: 'edu-verse', msg: 'flutter + firebase campus app for four user roles' },
  { repo: 'pathfinding-game', as: 'pathfinding', msg: 'A*, dijkstra and quadtrees, drawn live in C++ / SFML' },
];

// the first commit on this account (portfolio-website2)
export const root = { sha: 'cc7d779', date: '2025-08-07', msg: 'first portfolio site, plain html + css' };

export const stack = [
  { dir: 'web/', items: ['typescript', 'javascript', 'react', 'nextdotjs', 'nodedotjs', 'nestjs', 'tailwindcss', 'shopify'] },
  { dir: 'apps/', items: ['flutter', 'dart', 'firebase', 'supabase', 'blazor', 'dotnet', 'postgresql'] },
  { dir: 'systems/', items: ['cplusplus', 'csharp', 'python', 'asm', 'qt', 'linux', 'sfml'] },
];

export const stackLabels = {
  typescript: 'TypeScript', javascript: 'JavaScript', react: 'React', nextdotjs: 'Next.js', nodedotjs: 'Node.js',
  nestjs: 'NestJS', tailwindcss: 'Tailwind', shopify: 'Shopify', flutter: 'Flutter', dart: 'Dart',
  firebase: 'Firebase', supabase: 'Supabase', blazor: 'Blazor', dotnet: '.NET', postgresql: 'Postgres',
  cplusplus: 'C++', csharp: 'C#', python: 'Python', asm: 'x86 asm', qt: 'Qt', linux: 'Linux', sfml: 'SFML',
};

export const projects = [
  {
    repo: 'Cipher_Hall', lang: 'JavaScript', tags: ['React', 'NestJS', 'Postgres'],
    desc: 'Free, hands-on cybersecurity courses with browser-based labs: pentesting, malware analysis, cloud security, forensics.',
  },
  {
    repo: 'NanoOS-v3', lang: 'Assembly', tags: ['NASM', 'x86', 'osdev'],
    desc: 'A bare-metal 32-bit OS written from scratch: bootloader, cooperative multitasking kernel, drivers, shell and retro games.',
  },
  {
    repo: 'ratekaropk', lang: 'TypeScript', tags: ['Next.js', 'Supabase', 'OpenAI'], live: 'ratekaropk.vercel.app',
    desc: "Pakistan's first freelancer rate tool: benchmarked rates for 45+ skills, FBR tax calculator, AI-written proposals.",
  },
  {
    repo: 'DevScopeAI', lang: 'C#', tags: ['Blazor', '.NET 10'],
    desc: 'Security scanner for any GitHub repo: real-time static analysis, hardcoded-secret detection and git forensics.',
  },
  {
    repo: 'cerberus', lang: 'Python', tags: ['Blazor', 'scan workers'],
    desc: 'Automated vulnerability scanner: deep crawling, XSS / SQLi / RCE testing, CVE mapping and PDF audit reports.',
  },
  {
    repo: 'Edu-Verse', lang: 'Dart', tags: ['Flutter', 'Firebase'],
    desc: 'Campus app for students, faculty, recruiters and admins: marketplace, lost & found, timetable, AI study planner.',
  },
];

export const links = [
  { id: 'linkedin', label: 'LinkedIn', handle: '/in/muhammadahmed6', href: 'https://www.linkedin.com/in/muhammadahmed6' },
  { id: 'instagram', label: 'Instagram', handle: '@muhammadahmed2166', href: 'https://instagram.com/muhammadahmed2166' },
  { id: 'github', label: 'All repos', handle: '{repos} public repos', href: `https://github.com/${USER}?tab=repositories` },
];

// markup, styles and build files are left out of the language breakdown
export const notCode = ['HTML', 'CSS', 'SCSS', 'Makefile', 'CMake', 'Batchfile', 'Dockerfile', 'TSQL', 'Procfile'];
