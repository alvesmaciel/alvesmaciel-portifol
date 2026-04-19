/* ══════════════════════════════════════════════════════
   TERMINAL PORTFOLIO — MAIN JS
   Boot → Desktop → Terminal Engine → Commands
══════════════════════════════════════════════════════ */

'use strict';

// ── DOM refs ──────────────────────────────────────────
const boot        = document.getElementById('boot');
const biosEl      = document.getElementById('bios');
const biosText    = document.getElementById('bios-text');
const winBoot     = document.getElementById('win-boot');
const desktop     = document.getElementById('desktop');
const termWin     = document.getElementById('terminal-win');
const output      = document.getElementById('output');
const cmdInput    = document.getElementById('cmd-input');
const inputRow    = document.getElementById('input-row');
const fakeCursor  = document.getElementById('fake-cursor');
const matrixCanvas= document.getElementById('matrix-canvas');
const matrixExit  = document.getElementById('matrix-exit');
const startMenu   = document.getElementById('start-menu');

// ── State ─────────────────────────────────────────────
let history   = [];
let histIdx   = -1;
let maximized = false;
let matrixRAF = null;
let typeQueue = Promise.resolve();
let booting   = true;

// ── CLOCK ─────────────────────────────────────────────
function updateClock() {
  const now  = new Date();
  const time = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const date = now.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  document.getElementById('taskbar-time').textContent = time;
  document.getElementById('taskbar-date').textContent = date;
}
setInterval(updateClock, 1000);
updateClock();

// ══════════════════════════════════════════════════════
//  BOOT SEQUENCE
// ══════════════════════════════════════════════════════
const biosLines = [
  'American Megatrends BIOS v2.24.1274',
  '──────────────────────────────────────────────',
  '',
  'CPU: Intel Core i9-13900K @ 5.8GHz            [OK]',
  'Memory test: 32768MB DDR5-6000                [OK]',
  'NVMe SSD: 2TB Samsung 990 Pro                 [OK]',
  'GPU: NVIDIA RTX 4090 24GB                     [OK]',
  '',
  'Detecting boot device...',
  'Boot device: NVMe0 — DEV_PORTFOLIO            [OK]',
  '',
  'Starting Windows...',
];

async function runBoot() {
  // Phase 1: BIOS
  for (const line of biosLines) {
    await sleep(70);
    biosText.textContent += line + '\n';
  }
  await sleep(800);

  // Phase 2: Windows boot spinner
  biosEl.classList.add('hidden');
  winBoot.classList.remove('hidden');
  await sleep(2200);

  // Phase 3: Transition to desktop
  boot.style.transition = 'opacity .5s';
  boot.style.opacity = '0';
  await sleep(500);
  boot.classList.add('hidden');
  desktop.classList.remove('hidden');

  booting = false;
  await sleep(400);
  await bootTerminal();
}

// ══════════════════════════════════════════════════════
//  TERMINAL BOOT
// ══════════════════════════════════════════════════════
async function bootTerminal() {
  await printLine('Microsoft Windows [Version 11.0.26100.3915]', 'out-muted');
  await printLine('(c) Microsoft Corporation. All rights reserved.', 'out-muted');
  await printLine('', 'out-blank');
  await printLine('Initializing portfolio environment...', 'out-muted');
  await sleep(300);
  await printLine('✔ Node.js runtime loaded', 'out-success', 12);
  await printLine('✔ Portfolio modules mounted', 'out-success', 12);
  await printLine('✔ Project database connected', 'out-success', 12);
  await printLine('', 'out-blank');
  await typewriterLine('Welcome to the portfolio terminal of ', 'out-accent', 18);
await typewriterLine('  __  __    _    ____ ___ _____ _     ', 'out-header', 4);
await typewriterLine(' |  \\/  |  / \\  / ___|_ _| ____| |    ', 'out-header', 4);
await typewriterLine(' | |\\/| | / _ \\| |    | ||  _| | |    ', 'out-header', 4);
await typewriterLine(' | |  | |/ ___ \\ |___ | || |___| |___ ', 'out-header', 4);
await typewriterLine(' |_|  |_/_/   \\_\\____|___|_____|_____|', 'out-header', 4);
  await printLine('', 'out-blank');
  await printLine("Type 'help' to see available commands.", 'out-muted');
  await printLine('', 'out-blank');
  enableInput();
}

// ══════════════════════════════════════════════════════
//  OUTPUT HELPERS
// ══════════════════════════════════════════════════════
function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function printLine(text, cls = 'out-info', delay = 0) {
  return new Promise(async r => {
    if (delay) await sleep(delay);
    const span = document.createElement('span');
    span.className = `out-line ${cls}`;
    span.textContent = text;
    output.appendChild(span);
    scrollBottom();
    r();
  });
}

function printHTML(html, cls = 'out-info', delay = 0) {
  return new Promise(async r => {
    if (delay) await sleep(delay);
    const span = document.createElement('span');
    span.className = `out-line ${cls}`;
    span.innerHTML = html;
    output.appendChild(span);
    scrollBottom();
    r();
  });
}

function typewriterLine(text, cls = 'out-info', speed = 22) {
  return new Promise(async r => {
    const span = document.createElement('span');
    span.className = `out-line ${cls} typing-cursor`;
    output.appendChild(span);
    for (const ch of text) {
      span.textContent += ch;
      scrollBottom();
      await sleep(speed);
    }
    span.classList.remove('typing-cursor');
    r();
  });
}

async function printLines(lines, cls = 'out-info', delay = 0) {
  for (const l of lines) await printLine(l, cls, delay);
}

function scrollBottom() {
  const t = document.getElementById('terminal');
  t.scrollTop = t.scrollHeight;
}

// ══════════════════════════════════════════════════════
//  INPUT / HISTORY
// ══════════════════════════════════════════════════════
function enableInput() {
  inputRow.style.display = 'flex';
  fakeCursor.classList.add('cursor-visible');
  cmdInput.focus();
}

function disableInput() {
  inputRow.style.display = 'none';
  fakeCursor.classList.remove('cursor-visible');
}

function focusInput() {
  if (!booting) cmdInput.focus();
}
window.focusInput = focusInput;

function focusTerminal() {
  termWin.style.display = 'flex';
  focusInput();
}
window.focusTerminal = focusTerminal;

cmdInput.addEventListener('keydown', async e => {
  if (e.key === 'Enter') {
    const raw = cmdInput.value.trim();
    cmdInput.value = '';
    if (!raw) return;

    history.unshift(raw);
    histIdx = -1;

    // Echo command
    const echoSpan = document.createElement('span');
    echoSpan.className = 'out-line';
    echoSpan.innerHTML = `<span style="color:var(--green)">dev@portfolio:~$</span> <span class="out-cmd">${escHtml(raw)}</span>`;
    output.appendChild(echoSpan);
    printLine('', 'out-blank');

    disableInput();
    await processCommand(raw);
    await printLine('', 'out-blank');
    enableInput();

  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (histIdx < history.length - 1) {
      histIdx++;
      cmdInput.value = history[histIdx];
    }
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (histIdx > 0) {
      histIdx--;
      cmdInput.value = history[histIdx];
    } else {
      histIdx = -1;
      cmdInput.value = '';
    }
  } else if (e.key === 'Tab') {
    e.preventDefault();
    autocomplete(cmdInput.value);
  }
});

const COMMANDS = ['help','about','projects','skills','contact','clear','ls','whoami','neofetch','matrix','get /projects','fetch skills','open project'];

function autocomplete(val) {
  if (!val) return;
  const match = COMMANDS.find(c => c.startsWith(val.toLowerCase()));
  if (match) cmdInput.value = match;
}

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

// ══════════════════════════════════════════════════════
//  COMMAND PROCESSOR
// ══════════════════════════════════════════════════════
async function processCommand(raw) {
  const cmd  = raw.toLowerCase().trim();
  const args = cmd.split(/\s+/);

  switch (true) {
    case cmd === 'help':         return cmdHelp();
    case cmd === 'about':        return cmdAbout();
    case cmd === 'whoami':       return cmdWhoami();
    case cmd === 'projects':     return cmdProjects();
    case cmd === 'skills':       return cmdSkills();
    case cmd === 'contact':      return cmdContact();
    case cmd === 'clear':        return cmdClear();
    case cmd === 'ls':           return cmdLs();
    case cmd === 'get /projects':return cmdGetProjects();
    case cmd === 'fetch skills': return cmdFetchSkills();
    case cmd.startsWith('open project'): return cmdOpenProject(raw.slice(13).trim());
    case cmd === 'matrix':       return cmdMatrix();
    case cmd === 'neofetch':     return cmdNeofetch();
    case cmd === 'exit':         return cmdExit();
    case cmd === 'pwd':
      return printLine('/home/dev/portfolio', 'out-info');
    case cmd === 'date':
      return printLine(new Date().toString(), 'out-info');
    case cmd === 'uname':
    case cmd === 'uname -a':
      return printLine('PortfolioOS 11.0 #1 SMP x86_64 GNU/JavaScript', 'out-info');
    case cmd === 'echo hello':
      return printLine('hello', 'out-info');
    case cmd.startsWith('echo'):
      return printLine(raw.slice(5), 'out-info');
    default:
      return printLine(`'${args[0]}' não é reconhecido como comando interno. Digite 'help'.`, 'out-error');
  }
}

// ══════════════════════════════════════════════════════
//  COMMANDS
// ══════════════════════════════════════════════════════

async function cmdHelp() {
  await printLine('┌─────────────────────────────────────────────────────┐', 'out-muted');
  await printLine('│             PORTFOLIO TERMINAL — HELP               │', 'out-header');
  await printLine('└─────────────────────────────────────────────────────┘', 'out-muted');
  await printLine('', 'out-blank');

  const cmds = [
    ['help',                   'Lista todos os comandos disponíveis'],
    ['about',                  'Sobre o desenvolvedor'],
    ['whoami',                 'Perfil resumido do dev'],
    ['projects',               'Lista de projetos com links'],
    ['open project <name>',    'Abre um projeto específico'],
    ['skills',                 'Tecnologias e habilidades'],
    ['contact',                'E-mail, GitHub, LinkedIn'],
    ['ls',                     'Diretório virtual do portfólio'],
    ['get /projects',          'Simula GET request → retorna JSON'],
    ['fetch skills',           'Simula fetch com loading animado'],
    ['neofetch',               'Informações do sistema estilo Linux'],
    ['matrix',                 'Ativa o modo Matrix 🟢'],
    ['clear',                  'Limpa o terminal'],
    ['pwd / date / uname',     'Utilitários Unix'],
  ];

  for (const [c, d] of cmds) {
    const span = document.createElement('span');
    span.className = 'out-line out-info';
    span.innerHTML = `  <span class="out-accent">${c.padEnd(30)}</span><span class="out-muted">${d}</span>`;
    output.appendChild(span);
    await sleep(18);
  }
  await printLine('', 'out-blank');
  await printLine('Dica: Use ↑ ↓ para navegar no histórico. Tab para autocomplete.', 'out-muted');
}

async function cmdAbout() {
  await printLine('╔════════════════════════════════════════╗', 'out-muted');
  await printLine('║           SOBRE O DESENVOLVEDOR        ║', 'out-header');
  await printLine('╚════════════════════════════════════════╝', 'out-muted');
  await printLine('', 'out-blank');
  await typewriterLine('  Olá! Sou Seu Nome, Software Engineer & Web Developer.', 'out-info', 16);
  await printLine('', 'out-blank');
  await printLine('  Apaixonado por construir produtos digitais de alta qualidade.', 'out-info', 14);
  await printLine('  Trabalho com arquitetura de sistemas, APIs escaláveis e', 'out-info', 14);
  await printLine('  interfaces modernas que fazem diferença na vida real.', 'out-info', 14);
  await printLine('', 'out-blank');
  await printLine('  📍  São Paulo, Brasil', 'out-info', 14);
  await printLine('  🎓  Ciência da Computação — Universidade XYZ', 'out-info', 14);
  await printLine('  💼  3+ anos de experiência profissional', 'out-info', 14);
  await printLine('  🚀  Disponível para freelas e oportunidades CLT/PJ', 'out-success', 14);
}

async function cmdWhoami() {
  await printLine('', 'out-blank');
  await printHTML(`
    <span class="out-muted">┌──────────────────────────────────────┐</span>
  `);
  await printHTML(`<span style="font-size:1.1rem">  👤 <span class="out-accent">Seu Nome</span></span>`);
  await printLine('  Role: Full Stack Developer / Software Engineer', 'out-info', 10);
  await printLine('  Stack: JavaScript · TypeScript · Python · PHP', 'out-info', 10);
  await printLine('  OS: Windows 11 + WSL2 (Ubuntu)', 'out-info', 10);
  await printLine('  Editor: VS Code + Neovim', 'out-info', 10);
  await printLine('  Shell: zsh + oh-my-zsh', 'out-info', 10);
  await printHTML(`<span class="out-muted">  └──────────────────────────────────────┘</span>`);
}

async function cmdProjects() {
  await printLine('┌─────────────────────────────────────────────────────┐', 'out-muted');
  await printLine('│                    PROJETOS                         │', 'out-header');
  await printLine('└─────────────────────────────────────────────────────┘', 'out-muted');
  await printLine('', 'out-blank');

  const projects = [
    { name: 'ecommerce-platform', desc: 'Loja full stack com Stripe, Auth e painel admin', stack: 'Next.js · PostgreSQL · Stripe', link: 'github.com/seu/ecommerce' },
    { name: 'realtime-chat',      desc: 'Chat em tempo real com salas e criptografia E2E', stack: 'Node.js · Socket.io · Redis',   link: 'github.com/seu/chat' },
    { name: 'ai-doc-analyzer',    desc: 'Analisa e resume documentos com IA generativa',  stack: 'Python · FastAPI · OpenAI',      link: 'github.com/seu/ai-doc' },
    { name: 'dev-portfolio',      desc: 'Este mesmo portfólio — terminal interativo',      stack: 'HTML · CSS · JS · Three.js',     link: 'github.com/seu/portfolio' },
  ];

  for (let i = 0; i < projects.length; i++) {
    const p = projects[i];
    await printLine(`  [${String(i+1).padStart(2,'0')}] ${p.name}`, 'out-accent', 30);
    await printLine(`       ${p.desc}`, 'out-info', 10);
    await printLine(`       Stack: ${p.stack}`, 'out-muted', 10);
    await printHTML(`       <span class="out-muted">Link: </span><span class="out-link" onclick="window.open('https://${p.link}')">${p.link} ↗</span>`, '', 10);
    await printLine('', 'out-blank');
  }

  await printLine("  Use: open project <name>  para ver detalhes", 'out-muted');
}

async function cmdOpenProject(name) {
  const map = {
    'ecommerce-platform': {
      title: 'E-commerce Platform',
      desc:  'Plataforma de e-commerce completa com checkout Stripe, autenticação JWT, painel admin e integração com APIs de entrega.',
      stack: ['Next.js 14', 'TypeScript', 'PostgreSQL', 'Prisma', 'Stripe', 'Docker'],
      status: 'Production',
      link: 'https://github.com/seu/ecommerce',
    },
    'realtime-chat': {
      title: 'Real-time Chat App',
      desc:  'App de mensagens em tempo real com salas privadas, criptografia E2E, presença online e push notifications.',
      stack: ['Node.js', 'Socket.io', 'Redis', 'MongoDB', 'React'],
      status: 'Production',
      link: 'https://github.com/seu/chat',
    },
    'ai-doc-analyzer': {
      title: 'AI Document Analyzer',
      desc:  'Ferramenta que processa PDFs e extrai dados estruturados usando embeddings e LLMs.',
      stack: ['Python', 'FastAPI', 'OpenAI', 'LangChain', 'PostgreSQL'],
      status: 'Beta',
      link: 'https://github.com/seu/ai-doc',
    },
    'dev-portfolio': {
      title: 'Terminal Portfolio',
      desc:  'Este portfólio! Um site que simula um desktop com terminal funcional, boot screen e matrix mode.',
      stack: ['HTML5', 'CSS3', 'JavaScript', 'Three.js'],
      status: 'Live ✨',
      link: 'https://github.com/seu/portfolio',
    },
  };

  const p = map[name.toLowerCase().replace(/ /g,'-')];
  if (!p) {
    await printLine(`Projeto '${name}' não encontrado. Use 'projects' para ver a lista.`, 'out-error');
    return;
  }

  await printLine(`Abrindo: ${p.title}...`, 'out-muted');
  await sleep(200);
  await printLine('', 'out-blank');
  await printLine(`  ▶ ${p.title}`, 'out-header');
  await printLine(`  ${p.desc}`, 'out-info');
  await printLine('', 'out-blank');
  await printLine(`  Status: ${p.status}`, 'out-success');
  await printLine(`  Stack:  ${p.stack.join(' · ')}`, 'out-muted');
  await printHTML(`  Link:   <span class="out-link" onclick="window.open('${p.link}')">${p.link} ↗</span>`);
}

async function cmdSkills() {
  await printLine('┌──────────────────────────────────────────┐', 'out-muted');
  await printLine('│              SKILLS & STACK              │', 'out-header');
  await printLine('└──────────────────────────────────────────┘', 'out-muted');
  await printLine('', 'out-blank');

  const skills = [
    { cat: 'Frontend',   items: ['JavaScript (ES2024)', 'TypeScript', 'React / Next.js', 'HTML5', 'CSS3 / Tailwind', 'Three.js'] },
    { cat: 'Backend',    items: ['Node.js / Express', 'Python / FastAPI', 'PHP / Laravel', 'REST · GraphQL · WebSockets'] },
    { cat: 'Database',   items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Prisma / Drizzle'] },
    { cat: 'DevOps',     items: ['Docker / Compose', 'GitHub Actions', 'AWS (EC2, S3, RDS)', 'Vercel / Railway'] },
    { cat: 'Tools',      items: ['Git / GitHub', 'Linux / WSL2', 'VS Code / Neovim', 'Figma'] },
  ];

  for (const s of skills) {
    await printHTML(`  <span class="out-accent">▸ ${s.cat}</span>`, '', 20);
    for (const item of s.items) {
      await printLine(`    · ${item}`, 'out-info', 25);
    }
    await printLine('', 'out-blank');
  }
}

async function cmdContact() {
  await printLine('┌─────────────────────────────────────┐', 'out-muted');
  await printLine('│             CONTATO                 │', 'out-header');
  await printLine('└─────────────────────────────────────┘', 'out-muted');
  await printLine('', 'out-blank');
  await printHTML(`  📧  <span class="out-link" onclick="window.open('mailto:dev@seusite.com')">dev@seusite.com ↗</span>`, '', 30);
  await printHTML(`  🐙  <span class="out-link" onclick="window.open('https://github.com/seunome')">github.com/seunome ↗</span>`, '', 30);
  await printHTML(`  💼  <span class="out-link" onclick="window.open('https://linkedin.com/in/seunome')">linkedin.com/in/seunome ↗</span>`, '', 30);
  await printHTML(`  🐦  <span class="out-link" onclick="window.open('https://twitter.com/seunome')">twitter.com/seunome ↗</span>`, '', 30);
  await printLine('', 'out-blank');
  await printLine('  Responderei em até 24h. Vamos conversar! 🚀', 'out-success');
}

async function cmdClear() {
  output.innerHTML = '';
}

async function cmdLs() {
  await printLine('total 42', 'out-muted');
  await sleep(40);
  const files = [
    ['drwxr-xr-x', 'dev', 'projects/'],
    ['drwxr-xr-x', 'dev', 'skills/'],
    ['-rw-r--r--', 'dev', 'about.md'],
    ['-rw-r--r--', 'dev', 'contact.json'],
    ['-rwxr-xr-x', 'dev', 'portfolio.exe'],
    ['-rw-r--r--', 'dev', 'README.md'],
    ['-rw-r--r--', 'dev', '.secret_plans.txt'],
  ];
  for (const [perm, user, name] of files) {
    const isDir  = perm.startsWith('d');
    const isExec = perm.includes('x') && !isDir;
    const cls    = isDir ? 'out-accent' : isExec ? 'out-success' : 'out-info';
    await printHTML(`  <span class="out-muted">${perm}  ${user}  </span><span class="${cls}">${name}</span>`, '', 30);
  }
}

async function cmdGetProjects() {
  await printLine('> GET /api/projects HTTP/1.1', 'out-muted');
  await printLine('> Host: portfolio.dev', 'out-muted');
  await printLine('> Accept: application/json', 'out-muted');
  await printLine('', 'out-blank');
  await sleep(400);
  await printLine('< HTTP/1.1 200 OK', 'out-success');
  await printLine('< Content-Type: application/json', 'out-muted');
  await printLine('', 'out-blank');

  const json = [
    `{`,
    `  "status": "success",`,
    `  "data": [`,
    `    { "id": 1, "name": "ecommerce-platform", "stars": 248, "status": "production" },`,
    `    { "id": 2, "name": "realtime-chat",       "stars": 134, "status": "production" },`,
    `    { "id": 3, "name": "ai-doc-analyzer",     "stars": 89,  "status": "beta"       },`,
    `    { "id": 4, "name": "dev-portfolio",        "stars": 412, "status": "live"       }`,
    `  ],`,
    `  "total": 4`,
    `}`,
  ];

  for (const line of json) {
    const highlighted = line
      .replace(/"([^"]+)":/g,   '<span class="out-key">"$1"</span>:')
      .replace(/: "([^"]+)"/g,  ': <span class="out-str">"$1"</span>')
      .replace(/: (\d+)/g,      ': <span class="out-val">$1</span>')
      .replace(/[{}[\]]/g,      m => `<span class="out-muted">${m}</span>`);
    await printHTML(`  ${highlighted}`, '', 30);
  }
}

async function cmdFetchSkills() {
  await printLine('Iniciando fetch...', 'out-muted');
  await sleep(200);

  // Loading animation
  const frames = ['⠋','⠙','⠹','⠸','⠼','⠴','⠦','⠧','⠇','⠏'];
  const loadSpan = document.createElement('span');
  loadSpan.className = 'out-line out-accent';
  output.appendChild(loadSpan);
  scrollBottom();

  for (let i = 0; i < 18; i++) {
    loadSpan.textContent = `  ${frames[i % frames.length]} Fetching skills from database...`;
    await sleep(80);
  }
  loadSpan.textContent = '  ✔ Skills carregadas com sucesso!';
  loadSpan.className = 'out-line out-success';

  await printLine('', 'out-blank');
  await sleep(200);
  await cmdSkills();
}

async function cmdNeofetch() {
  const logo = [
    '   ██████╗ ███████╗██╗   ██╗',
    '   ██╔══██╗██╔════╝██║   ██║',
    '   ██║  ██║█████╗  ██║   ██║',
    '   ██║  ██║██╔══╝  ╚██╗ ██╔╝',
    '   ██████╔╝███████╗ ╚████╔╝ ',
    '   ╚═════╝ ╚══════╝  ╚═══╝  ',
  ];

  const info = [
    ['OS',      'PortfolioOS 11.0 (Windows Terminal)'],
    ['Host',    'portfolio.seusite.dev'],
    ['Kernel',  'JavaScript ES2024 + V8 12.x'],
    ['Shell',   'TerminalJS v1.0.0'],
    ['Theme',   'Dark Catppuccin Mocha'],
    ['Font',    'Cascadia Code 11'],
    ['Stack',   'JS · TS · Python · PHP'],
    ['CPU',     'Brain @ 4.2GHz (coffee-cooled)'],
    ['Memory',  '3+ anos de experiência'],
    ['Uptime',  'desde 2021'],
  ];

  const maxLen = Math.max(logo.length, info.length);

  for (let i = 0; i < maxLen; i++) {
    const l = logo[i] || ' '.repeat(30);
    const row = info[i];
    let right = '';
    if (row) {
      right = `<span class="out-accent">${row[0].padEnd(10)}</span><span class="out-muted">: </span><span class="out-info">${row[1]}</span>`;
    }
    await printHTML(`<span class="neo-logo">${l}</span>   ${right}`, '', 40);
  }

  await printLine('', 'out-blank');
  // Color swatches
  const colors = ['#f38ba8','#fab387','#f9e2af','#a6e3a1','#89dceb','#89b4fa','#cba6f7','#f5c2e7'];
  const swatchHtml = colors.map(c =>
    `<span style="background:${c};color:${c};padding:0 1.1ch;border-radius:2px">█</span>`
  ).join('');
  await printHTML(`  ${swatchHtml}`, '');
}

async function cmdMatrix() {
  await printLine('Iniciando Matrix mode...', 'out-success');
  await sleep(400);
  startMatrix();
}

async function cmdExit() {
  await printLine('Encerrando sessão...', 'out-muted');
  await sleep(600);
  closeTerminal();
}

// ══════════════════════════════════════════════════════
//  MATRIX RAIN
// ══════════════════════════════════════════════════════
function startMatrix() {
  matrixCanvas.classList.remove('hidden');
  matrixExit.classList.remove('hidden');
  matrixCanvas.width  = window.innerWidth;
  matrixCanvas.height = window.innerHeight;

  const ctx = matrixCanvas.getContext('2d');
  const cols = Math.floor(matrixCanvas.width / 16);
  const drops = Array(cols).fill(1);
  const chars  = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF<>{}[]|\\/_-+;:,.?!@#$%^&*()';

  function drawMatrix() {
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    ctx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
    ctx.fillStyle = '#0f0';
    ctx.font = '14px Cascadia Code, monospace';

    for (let i = 0; i < drops.length; i++) {
      const c = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillStyle = drops[i] * 16 < 60 ? '#afffaf' : '#0f0';
      ctx.fillText(c, i * 16, drops[i] * 16);
      if (drops[i] * 16 > matrixCanvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    }
    matrixRAF = requestAnimationFrame(drawMatrix);
  }

  matrixRAF = requestAnimationFrame(drawMatrix);

  const onKey = () => exitMatrix();
  document.addEventListener('keydown', onKey, { once: true });
  matrixCanvas._exitKey = onKey;
}

function exitMatrix() {
  cancelAnimationFrame(matrixRAF);
  matrixCanvas.classList.add('hidden');
  matrixExit.classList.add('hidden');
  document.removeEventListener('keydown', matrixCanvas._exitKey);
  focusInput();
}
window.exitMatrix = exitMatrix;

// ══════════════════════════════════════════════════════
//  WINDOW CONTROLS
// ══════════════════════════════════════════════════════
function minimizeTerminal() {
  termWin.style.display = 'none';
}
window.minimizeTerminal = minimizeTerminal;

function maximizeTerminal() {
  maximized = !maximized;
  termWin.classList.toggle('maximized', maximized);
}
window.maximizeTerminal = maximizeTerminal;

function closeTerminal() {
  termWin.style.transition = 'opacity .2s, transform .2s';
  termWin.style.opacity = '0';
  termWin.style.transform = 'translate(-50%,-50%) scale(.95)';
  setTimeout(() => {
    termWin.style.display = 'none';
    termWin.style.opacity = '';
    termWin.style.transform = '';
  }, 200);
}
window.closeTerminal = closeTerminal;

// ── Drag ──────────────────────────────────────────────
const titlebar = document.getElementById('titlebar');
let dragging = false;
let dragOffX = 0, dragOffY = 0;

titlebar.addEventListener('mousedown', e => {
  if (maximized) return;
  dragging = true;
  const rect = termWin.getBoundingClientRect();
  dragOffX = e.clientX - rect.left;
  dragOffY = e.clientY - rect.top;
  termWin.style.transition = 'none';
  termWin.style.transform  = 'none';
});

document.addEventListener('mousemove', e => {
  if (!dragging) return;
  termWin.style.left = (e.clientX - dragOffX) + 'px';
  termWin.style.top  = (e.clientY - dragOffY) + 'px';
});

document.addEventListener('mouseup', () => { dragging = false; });

// ── Start Menu ────────────────────────────────────────
function toggleStart() {
  startMenu.classList.toggle('hidden');
}
window.toggleStart = toggleStart;

document.addEventListener('click', e => {
  if (!startMenu.classList.contains('hidden') &&
      !startMenu.contains(e.target) &&
      !e.target.closest('.start-btn')) {
    startMenu.classList.add('hidden');
  }
});

// ── External runCmd (desktop icons) ──────────────────
async function runCmd(cmd) {
  focusTerminal();
  if (termWin.style.display === 'none') termWin.style.display = 'flex';

  const echoSpan = document.createElement('span');
  echoSpan.className = 'out-line';
  echoSpan.innerHTML = `<span style="color:var(--green)">dev@portfolio:~$</span> <span class="out-cmd">${cmd}</span>`;
  output.appendChild(echoSpan);
  printLine('', 'out-blank');

  disableInput();
  await processCommand(cmd);
  await printLine('', 'out-blank');
  enableInput();
}
window.runCmd = runCmd;

// ══════════════════════════════════════════════════════
//  INIT
// ══════════════════════════════════════════════════════
runBoot();
