// The words on the cards. Numbers, SHAs, dates and stars are filled in from GitHub at build time.

export const USER = 'muhammmad-ahmed-dev';

// the cover. `covers` are the lines on the right, like on a magazine.
export const hero = {
  full: 'Muhammad Ahmed',
  name: 'AHMED',
  role: ['Full-stack developer', 'Islamabad, Pakistan'],
  covers: [['3 client sites', 'live in production'], ['A 32-bit OS', 'in x86 assembly'], ['60 free courses', 'on cybersecurity']],
};

// plain text under the cover, so it can be read, searched and translated
export const intro = 'I build websites and apps for clients. To learn how computers really work, I also write the low-level parts: an operating system in assembly, a disk forensics tool, a vulnerability scanner. I study computer science at Air University.';

// repos to read commits from: hours for the activity card, latest push for the journey card
export const log = [
  { repo: 'Cipher_Hall', as: 'CipherHall' },
  { repo: 'elevate-ui', as: 'Elevate UI' },
  { repo: 'cerberus', as: 'Cerberus' },
  { repo: 'MasmGen-LabMaster', as: 'MasmGen' },
  { repo: 'NanoOS-v3', as: 'NanoOS' },
  { repo: 'ratekaropk', as: 'RateKaro' },
  { repo: 'DevScopeAI', as: 'DevScope AI' },
  { repo: 'Edu-Verse', as: 'EduVerse' },
  { repo: 'pathfinding-game', as: 'Pathfinding' },
];

// the stack, top to bottom. `code` names an excerpt in data/layers.json, copied from `file`.
export const layers = [
  { name: 'The browser', tools: ['Client sites, Tailwind, Shopify'] },
  { name: 'TypeScript', tools: ['React, Next.js, Node.js, NestJS,', 'Supabase, Postgres'], code: 'ts', file: 'ratekaropk/lib/marketRates.ts' },
  { name: 'Dart', tools: ['Flutter, Firebase'], code: 'dart', file: 'Edu-Verse/lib/timetable/timetable_service.dart' },
  { name: 'C# and Python', tools: ['.NET, Blazor, FastAPI'], code: 'cs', file: 'DevScopeAI/Services/StaticAnalysisEngine.cs' },
  { name: 'C++', tools: ['Linux, Qt, SFML'], code: 'cpp', file: 'pathfinding-game/src/Pathfinder.cpp' },
  { name: 'x86 assembly', tools: ['NASM, MASM, no libraries'], code: 'asm', file: 'NanoOS-v3/Apps/shell.asm' },
];

// running project cards, in page order. `draw` names the screen in cards/demos.mjs.
// Counts come from the repos: wc -l, files under module/ and Analyzers/, route decorators.
export const demos = [
  {
    draw: 'bayaan', repo: 'bayaan', url: 'https://github.com/ABDUL-HANNAN-code/pakistani-sign-language-translator', title: 'Bayaan AI',
    cmd: 'sign language translator', right: 'Signs: HFAD, CC BY 4.0',
    desc: 'Translates Pakistani Sign Language both ways. Signs on camera become English and Urdu, typed words become signs.',
    facts: [['788', 'signs'], ['90.6%', 'right first guess'], ['3', 'takes teach a new sign'], ['no GPU', 'a normal laptop']],
    notes: ['My part: all the development', 'Networks trained by the rest of the team', 'Python, FastAPI, MediaPipe, three.js'],
  },
  {
    draw: 'elevate', repo: 'elevate-ui', title: 'Elevate UI', cmd: 'design skill', right: 'Both pages are samples from the repo',
    desc: 'A design skill for coding agents. It opens the page in a real browser, finds what is broken and says how to fix it.',
    facts: [['61', 'own rules'], ['795', 'tests'], ['0', 'API keys']],
    notes: ['TypeScript, MCP, own browser driver', 'Your agent brings the model'],
    typed: ['elevate audit slop.html', 'elevate audit borehole/index.html'], page: 'A test page, bad on purpose', fine: 'Nothing measurable is wrong.',
    // number in the report, its words, how far it comes out of the page, where the number sits
    faults: [
      [6, '8 stock phrases', 44], [4, 'Text at 1.98:1 contrast', 62], [10, 'A link goes nowhere', 40], [18, 'A heading jumps from h1 to h4', 46],
      [1, 'The page scrolls sideways', 24], [2, 'An image does not load', 34, 'right'], [9, 'Placeholder text left in', 48, 'right'], [11, 'A field has no label', 64, 'right'],
    ],
  },
  {
    draw: 'aletheia', repo: 'aletheia', url: 'https://github.com/ABDUL-HANNAN-code/CS325L-A-2-ALETHEIA', title: 'Aletheia',
    cmd: 'forensic workstation', right: 'Hashes and log: a real run',
    desc: 'A Linux forensic workstation. It images a disk, hash-links every step and catches a single changed byte.',
    facts: [['7,124', 'lines of C / C++'], ['1.4x', 'faster verify'], ['3', 'xv6 syscalls'], ['3', 'developers']],
    notes: ['My part: evidence acquisition', 'C11, Qt 6, SQLite, Linux 6.12'],
  },
  {
    draw: 'cerberus', repo: 'cerberus', title: 'Cerberus', cmd: 'vulnerability scanner', right: 'Rack: an example. Screens: the app',
    desc: 'Scans a target you own: recon, ports, CVE lookup and web attacks, then writes the PDF report.',
    facts: [['18', 'scanner files'], ['5', 'scan profiles'], ['4', 'extra tools'], ['PDF', 'audit report']],
    notes: ['Python workers, Blazor UI', 'Only for authorized targets'],
  },
  {
    draw: 'devscope', repo: 'DevScopeAI', title: 'DevScope AI', cmd: 'static analysis', right: 'City: its own files. Screens: the app',
    desc: 'Paste a GitHub repo. It clones it, reads the code and git history, and scores the health.',
    facts: [['13', 'analyzers'], ['12.8k', 'lines C# / Razor'], ['4', 'pipeline stages'], ['PDF', '+ CSV export']],
    notes: ['.NET 10, Blazor, Supabase', 'Secrets, taint, git forensics'],
  },
  {
    draw: 'quantum', repo: 'Quantum_Vault', title: 'Quantum Vault', cmd: 'time capsules', right: 'Example capsule, real sign-in page',
    desc: 'Digital time capsules: seal a message today and it only opens on the date you picked.',
    facts: [['42', 'API routes'], ['5', 'capsule types'], ['1,024', 'shots per circuit'], ['live', 'chat']],
    notes: ['FastAPI, MongoDB, Redis', 'Circuits run on Qiskit'],
  },
  {
    draw: 'pathfinding', repo: 'pathfinding-game', title: 'Pathfinding', cmd: 'A* vs BFS vs DFS', right: 'Real searches, same map',
    desc: 'Draw walls, pick a start and an end, then watch each algorithm hunt for the way through.',
    facts: [['2,588', 'lines of C++'], ['4', 'searches'], ['3', 'maze generators'], ['60x40', 'grid']],
    notes: ['C++, SFML, quadtree', 'Semester project'],
  },
  {
    draw: 'eduverse', repo: 'Edu-Verse', title: 'EduVerse', cmd: 'flutter run', right: 'Shown: example data',
    desc: 'One campus app for everyone: timetable, lost & found, marketplace, placements, AI planner.',
    facts: [['33k', 'lines of Dart'], ['4', 'user roles'], ['8', 'home modules'], ['push', 'notifications']],
    notes: ['Flutter, Firebase, GetX', 'Semester project'],
  },
];

// half-width running cards
export const minis = [
  {
    draw: 'ratekaro', repo: 'ratekaropk', title: 'RateKaro', host: 'ratekaropk.vercel.app', tags: 'Next.js, Supabase, OpenAI. Click to open the live site',
    desc: 'Freelance rates in Pakistan for 45+ skills, with an FBR tax calculator and AI-written proposals.',
  },
  {
    draw: 'masmgen', repo: 'MasmGen-LabMaster', title: 'MasmGen', tags: '.NET 10, MASM, Irvine32 and Irvine64. Runs offline',
    desc: 'Plain-English lab prompts in, ready-to-compile assembly files out.',
  },
];

// client sites. Images are captures of the public pages.
export const clients = [
  {
    id: 'noblecore', name: 'NobleCoreMBS', host: 'noblecorembs.com', image: 'client-noble.webp', size: [480, 4200], bg: '#fff', status: 'live',
    desc: 'Medical billing and revenue cycle company site for healthcare practices.',
  },
  {
    id: 'muhammadans', name: 'Muhammad Ans', host: 'muhammadanss.com', image: 'client-anss.webp', size: [480, 5250], bg: '#050d16', status: 'live',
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
  repo: 'Cipher_Hall', title: 'CipherHall', host: 'cipher-hall.vercel.app',
  head: 'cipherhall-head.webp', page: 'cipherhall-page.webp', frames: 13,
  desc: 'Free security courses that run the attack first, explain why it works, then walk you through the fix.',
  facts: [['60', 'courses'], ['1,866', 'lessons'], ['12', 'tracks'], ['57', 'API endpoints']],
  notes: ['React 19, NestJS, Postgres', 'Built by a team of three'],
};

// the NanoOS screen. Roles are the ones in the repo's README; line counts are wc -l over *.asm.
export const nanoos = {
  repo: 'NanoOS-v3', title: 'NanoOS',
  desc: 'A 32-bit operating system with no C and no libraries. It boots from its own 512-byte boot sector.',
  facts: [['8,345', 'lines of x86 asm'], ['45', 'shell commands'], ['0', 'lines of C'], ['2', 'developers']],
  notes: ['My part: the shell and the apps', 'Kernel and graphics by Hannan'],
};

// journey card: a repo's creation date comes from GitHub, the tag is what it was built with.
// A repo of somebody else needs its `date` here.
export const journey = [
  { repo: 'portfolio-website2', as: 'First site', tag: 'HTML' },
  { repo: 'pathfinding-game', as: 'Pathfinding', tag: 'C++' },
  { repo: 'Edu-Verse', as: 'EduVerse', tag: 'Flutter' },
  { repo: 'cerberus', as: 'Cerberus', tag: 'Python' },
  { repo: 'DevScopeAI', as: 'DevScope AI', tag: 'Blazor' },
  { repo: 'NanoOS-v3', as: 'NanoOS', tag: 'x86' },
  { repo: 'ratekaropk', as: 'RateKaro', tag: 'Next.js' },
  { repo: 'MasmGen-LabMaster', as: 'MasmGen', tag: 'C#' },
  { repo: 'elevate-ui', as: 'Elevate UI', tag: 'TypeScript' },
  { date: '2026-12-16', as: 'Bayaan AI', tag: 'FastAPI' },
];

export const timezone = { offset: 5, name: 'PKT' };

export const links = [
  { id: 'linkedin', label: 'LinkedIn', handle: '/in/muhammadahmed6', href: 'https://www.linkedin.com/in/muhammadahmed6' },
  { id: 'instagram', label: 'Instagram', handle: '@muhammadahmed2166', href: 'https://instagram.com/muhammadahmed2166' },
  { id: 'github', label: 'All repos', handle: '{repos} public repos', href: `https://github.com/${USER}?tab=repositories` },
];

// markup, styles and build files are left out of the language breakdown
export const notCode = ['HTML', 'CSS', 'SCSS', 'Makefile', 'CMake', 'Batchfile', 'Dockerfile', 'TSQL', 'Procfile'];
