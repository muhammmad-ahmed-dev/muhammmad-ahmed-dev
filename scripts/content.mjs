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

// running project cards, in page order. `draw` names the screen in cards/demos.mjs.
// Counts come from the repos: wc -l, files under module/ and Analyzers/, route decorators.
export const demos = [
  {
    draw: 'aletheia', repo: 'aletheia', url: 'https://github.com/ABDUL-HANNAN-code/CS325L-A-2-ALETHEIA', title: 'ALETHEIA',
    cmd: 'forensic workstation', right: 'output of a real run',
    desc: 'A Linux forensic workstation. It images a disk, hash-links every step and catches a single changed byte.',
    facts: [['7,124', 'lines of C / C++'], ['1.4x', 'faster verify'], ['3', 'xv6 syscalls'], ['3', 'developers']],
    notes: ['mine: evidence acquisition', 'C11 · Qt 6 · SQLite · linux 6.12'],
  },
  {
    draw: 'cerberus', repo: 'cerberus', title: 'CERBERUS', cmd: 'vulnerability scanner', right: 'example scan',
    desc: 'Scans a target you own: recon, ports, CVE lookup and web attacks, then writes the PDF report.',
    facts: [['18', 'scanner files'], ['5', 'scan profiles'], ['4', 'extra tools'], ['PDF', 'audit report']],
    notes: ['Python workers + Blazor UI', 'only for authorized targets'],
  },
  {
    draw: 'devscope', repo: 'DevScopeAI', title: 'DEVSCOPE', cmd: 'static analysis', right: 'example scan',
    desc: 'Paste a GitHub repo. It clones it, reads the code and git history, and scores the health.',
    facts: [['13', 'analyzers'], ['12.8k', 'lines C# / Razor'], ['4', 'pipeline stages'], ['PDF', '+ CSV export']],
    notes: ['.NET 10 · Blazor · Supabase', 'secrets, taint, git forensics'],
  },
  {
    draw: 'quantum', repo: 'Quantum_Vault', title: 'QUANTUM', cmd: 'time capsules', right: 'example capsule',
    desc: 'Digital time capsules: seal a message today and it only opens on the date you picked.',
    facts: [['42', 'API routes'], ['5', 'capsule types'], ['1,024', 'shots per circuit'], ['live', 'chat']],
    notes: ['FastAPI · MongoDB · Redis', 'circuits run on qiskit'],
  },
  {
    draw: 'pathfinding', repo: 'pathfinding-game', title: 'PATHFIND', cmd: 'A* vs BFS vs DFS', right: 'real searches, same map',
    desc: 'Draw walls, pick a start and an end, then watch each algorithm hunt for the way through.',
    facts: [['2,588', 'lines of C++'], ['4', 'searches'], ['3', 'maze generators'], ['60x40', 'grid']],
    notes: ['C++ · SFML · quadtree', 'semester project'],
  },
  {
    draw: 'eduverse', repo: 'Edu-Verse', title: 'EDUVERSE', cmd: 'flutter run', right: 'example data',
    desc: 'One campus app for everyone: timetable, lost & found, marketplace, placements, AI planner.',
    facts: [['33k', 'lines of Dart'], ['4', 'user roles'], ['8', 'home modules'], ['push', 'notifications']],
    notes: ['Flutter · Firebase · GetX', 'semester project'],
  },
];

// half-width running cards
export const minis = [
  {
    draw: 'ratekaro', repo: 'ratekaropk', right: '', tags: 'Next.js · Supabase · OpenAI · ratekaropk.vercel.app',
    desc: 'Freelance rates in Pakistan for 45+ skills, with an FBR tax calculator and AI-written proposals.',
  },
  {
    draw: 'masmgen', repo: 'MasmGen-LabMaster', right: 'runs offline', tags: '.NET 10 · MASM · Irvine32 / Irvine64',
    desc: 'Plain-English lab prompts in, ready-to-compile assembly files out.',
  },
];

// client sites. Images are captures of the public pages.
export const clients = [
  {
    id: 'noblecore', name: 'NobleCoreMBS', host: 'noblecorembs.com', image: 'client-noble.webp', size: [480, 1368], bg: '#fff', status: 'live',
    desc: 'Medical billing and revenue cycle company site for healthcare practices.',
  },
  {
    id: 'muhammadans', name: 'Muhammad Ans', host: 'muhammadanss.com', image: 'client-anss.webp', size: [480, 1680], bg: '#050d16', status: 'live',
    desc: 'Medical documentation and RCM freelancer, with a service plan builder.',
  },
  {
    id: 'revcare', name: 'RevCare Edge', host: 'revcareedge.com', image: 'client-revcare.webp', size: [480, 1997], bg: '#fff', status: 'live',
    desc: 'Medical billing and RCM company site. Opens from the United States only.',
  },
];

// featured card. Counts: 60 published courses / 12 tracks / 1,866 lessons on the live site,
// 57 endpoints from docs/API.md. The page image is one 1280x732 view per homepage
// section, stacked; the header is separate because it stays put while the page scrolls.
export const spotlight = {
  repo: 'Cipher_Hall', title: 'CIPHERHALL', host: 'cipher-hall.vercel.app',
  head: 'cipherhall-head.webp', page: 'cipherhall-page.webp', frames: 13,
  desc: 'Free security courses that run the attack first, explain why it works, then walk you through the fix.',
  facts: [['60', 'courses'], ['1,866', 'lessons'], ['12', 'tracks'], ['57', 'API endpoints']],
  notes: ['React 19 · NestJS · Postgres', 'course recommender + AI tutor', 'built by a team of 3'],
};

// the NanoOS screen. Roles are the ones in the repo's README; line counts are wc -l over *.asm.
export const nanoos = {
  repo: 'NanoOS-v3', title: 'NANOOS',
  desc: 'A 32-bit operating system with no C and no libraries. It boots from its own 512-byte boot sector.',
  facts: [['8,345', 'lines of x86 asm'], ['45', 'shell commands'], ['0', 'lines of C'], ['2', 'developers']],
  notes: ['mine: the shell and the apps', "hanan's: the kernel and graphics"],
};

// in-progress card: phases as listed in the repo's README
export const workshop = {
  repo: 'elevate-ui', title: 'elevate-ui',
  desc: 'AI agents write UIs that work but look off. Elevate renders the page, critiques it and checks every fix.',
  steps: ['render', 'inspect', 'critique', 'patch', 'verify', 'rollback'],
  phases: [['foundation', true], ['analysis & synthesis', true], ['mutation & safety loop', false], ['reporting & MCP', false]],
};

// journey card: a repo's creation date comes from GitHub, the tag is what it was built with
export const journey = [
  { repo: 'portfolio-website2', as: 'first site', tag: 'html + css' },
  { repo: 'pathfinding-game', as: 'pathfinding', tag: 'c++' },
  { repo: 'Edu-Verse', as: 'edu-verse', tag: 'flutter' },
  { repo: 'cerberus', as: 'cerberus', tag: 'python' },
  { repo: 'DevScopeAI', as: 'devscopeai', tag: 'blazor' },
  { repo: 'NanoOS-v3', as: 'nanoos', tag: 'x86 asm' },
  { repo: 'ratekaropk', as: 'ratekaropk', tag: 'next.js' },
  { repo: 'MasmGen-LabMaster', as: 'masmgen', tag: 'c#' },
  { repo: 'elevate-ui', as: 'elevate-ui', tag: 'typescript' },
];

export const timezone = { offset: 5, name: 'PKT' };

export const links = [
  { id: 'linkedin', label: 'LinkedIn', handle: '/in/muhammadahmed6', href: 'https://www.linkedin.com/in/muhammadahmed6' },
  { id: 'instagram', label: 'Instagram', handle: '@muhammadahmed2166', href: 'https://instagram.com/muhammadahmed2166' },
  { id: 'github', label: 'All repos', handle: '{repos} public repos', href: `https://github.com/${USER}?tab=repositories` },
];

// markup, styles and build files are left out of the language breakdown
export const notCode = ['HTML', 'CSS', 'SCSS', 'Makefile', 'CMake', 'Batchfile', 'Dockerfile', 'TSQL', 'Procfile'];
