// Verified credentials, badges and skills mapped onto the 3D bookshelf spines and ex-libris viewer.
const SANS = '"Archivo Narrow", "Arial Narrow", Arial, sans-serif';
const TYPE = '"Special Elite", "Courier New", monospace';
const SERIF = 'Spectral, Georgia, serif';

export const PROFILES = [
  { label: 'Credly', url: 'https://www.credly.com/users/craig-t-burton' },
  { label: 'Credly Badges', url: 'https://www.credly.com/users/craig-t-burton/badges/credly' },
  { label: 'Credly Skills', url: 'https://www.credly.com/users/craig-t-burton/skills' },
  { label: 'g.dev', url: 'https://g.dev/ctb-digital-marketing' },
  { label: 'Accredible Wallet', url: 'https://www.credential.net/profile/craig-terence-burton/wallet' },
];

export const SKILLS = [
  'AI Agents', 'AI Ethics', 'ADK', 'Agent Designer', 'Agent Development Kit',
  'Agent Runtime', 'Agent2Agent Protocol', 'Antigravity CLI', 'Application Development',
  'Artificial Intelligence (AI)', 'Artificial Intelligence Applications', 'BigQuery',
  'Business Acumen', 'Business Analysis', 'Business Awareness', 'Cloud Computing',
  'Gemini', 'Gemini APIs', 'Gemini Enterprise', 'Generative AI', 'Google Cloud',
  'Google Cloud Platform (GCP)', 'Large Language Models Fine-Tuning',
  'Machine Learning (ML)', 'Model Training', 'Pretraining Large Language Models',
  'Prompt Engineering', 'Python', 'Strategic Business Units', 'Streamlit',
  'Tokenization', 'Vertex AI',
];

// Each entry maps to a real 3D spine in site/baked/scene.json.
// Lower shelf (eye level): spine .. spine.016. Upper shelf: spine.017 .. spine.030.
export const BOOKS = [
  // ---- Flagship Credly badges (centre of lower shelf)
  {
    spine: 'spine.008', platform: 'credly', kind: 'Certification',
    spineTitle: 'Generative AI Leader', title: 'Generative AI Leader Certification',
    issuer: 'Google Cloud', date: '8 Dec 2026', level: 'Foundational · Valid to Dec 2029',
    color: '7a1f1f', accent: '#f2c878',
    summary: 'Google Cloud certification covering enterprise gen AI strategy, responsible AI adoption, and Google Cloud’s AI-first offerings across business functions.',
    url: 'https://www.credly.com/badges/18e25f26-d2a3-49d5-8765-f3b70e08c4c3',
  },
  {
    spine: 'spine.009', platform: 'credly', kind: 'Badge',
    spineTitle: 'AI Agents with ADK', title: 'Engineer AI Agents with Agent Development Kit (ADK)',
    issuer: 'Google Cloud', date: '28 Jul 2026', level: 'Intermediate',
    color: '1f3d6b', accent: '#f2c878',
    summary: 'Hands-on agent architecture, Agent Designer, Agent Runtime, and multi-agent engineering with Google’s Agent Development Kit.',
    url: 'https://www.credly.com/badges/3c8fb973-6cd6-4cd1-b80b-a41de0df2515',
  },
  {
    spine: 'spine.010', platform: 'credly', kind: 'Labs Badge',
    spineTitle: 'F1 Analytics Agent', title: 'Labs: OnAir August 2026 — Build an AI-Powered F1 Analytics Agent with McLaren Racing',
    issuer: 'Explore Google Cloud', date: '21 Aug 2026',
    color: 'c9a227', accent: '#1c1a16',
    summary: 'Built an AI-powered Formula 1 telemetry & analytics agent with Google Cloud and McLaren Racing using ADK and BigQuery.',
    url: 'https://www.credly.com/badges/e3b2b5cc-691c-4ec6-bc2d-99bb59b48f02',
  },
  {
    spine: 'spine.013', platform: 'credly', kind: 'Badge',
    spineTitle: 'Cloud Technical Series', title: 'Cloud Technical Series',
    issuer: 'Explore Google Cloud', date: '7 Aug 2026',
    color: '3a3a3a', accent: '#f2c878',
    summary: 'Google Cloud Technical Series completion covering ADK, Agent2Agent Protocol, Antigravity CLI, and Gemini Enterprise.',
    url: 'https://www.credly.com/badges/77bb1c1b-cf98-4008-bbb3-6bcb47770668',
  },
  {
    spine: 'spine.014', platform: 'credly', kind: 'Skill Badge',
    spineTitle: 'Gemini & Streamlit Apps', title: 'Develop GenAI Apps with Gemini and Streamlit Skill Badge',
    issuer: 'Google Cloud', date: '21 Nov 2025', level: 'Intermediate',
    color: '204a4a', accent: '#f2c878',
    summary: 'Building and deploying generative AI applications with Gemini APIs, Python, Streamlit, and Vertex AI on Cloud Run.',
    url: 'https://www.credly.com/badges/7e9f1d44-27fc-499a-9262-2a30e6ebbd32',
  },
  {
    spine: 'spine.015', platform: 'credly', kind: 'Skill Badge',
    spineTitle: 'Prompt Design: Vertex AI', title: 'Prompt Design in Vertex AI Skill Badge',
    issuer: 'Google Cloud', date: '20 Nov 2025', level: 'Foundational',
    color: '2f5a3a', accent: '#f2c878',
    summary: 'Prompt engineering, multimodal analysis, and structured generation with Gemini models in Vertex AI.',
    url: 'https://www.credly.com/badges/16b39879-a0b1-4280-96ee-209eb53fbed6',
  },

  // ---- Accredible Wallet (2 verified certificates)
  {
    spine: 'spine.011', platform: 'accredible', kind: 'Certificate',
    spineTitle: 'CTS: Agentic AI Edition', title: 'Cloud Technical Series — Agentic AI Edition',
    issuer: 'Google Cloud Asia Pacific', date: '6 Aug 2026',
    color: '6b2f5a', accent: '#f2c878',
    summary: 'Verified Accredible certificate from Google Cloud Asia Pacific covering production agentic AI systems and workflows.',
    url: 'https://www.credential.net/6b20c778-34ed-4564-a982-7fe69dbb0cd6',
  },
  {
    spine: 'spine.012', platform: 'accredible', kind: 'Certificate',
    spineTitle: 'CTS: Gemini at Work', title: 'Cloud Technical Series — Gemini at Work Edition',
    issuer: 'Google Cloud Asia Pacific', date: '13 Nov 2025',
    color: 'd8d0b8', accent: '#7a1f1f',
    summary: 'Verified Accredible certificate from Google Cloud Asia Pacific on applying Gemini models across enterprise workflows.',
    url: 'https://www.credential.net/edbd6bd0-4282-43da-9b1c-4a5f35c840f9',
  },

  // ---- Featured Google Developer Program badges (left side of lower shelf)
  {
    spine: 'spine.006', platform: 'gdev', kind: 'Innovator',
    spineTitle: 'Maps Platform Innovators', title: 'Google Maps Platform Innovators',
    issuer: 'Google Developer Program', date: '2 Nov 2025',
    color: '2f5a3a', accent: '#f2c878',
    summary: 'Member of Google Maps Platform Innovators.',
    url: 'https://me.developers.google.com/badges/community/innovators/maps',
  },
  {
    spine: 'spine.005', platform: 'gdev', kind: 'Innovator',
    spineTitle: 'Google Cloud Innovator', title: 'Google Cloud Innovator',
    issuer: 'Google Developer Program', date: '8 Oct 2025',
    color: '1f3d6b', accent: '#f2c878',
    summary: 'Member of the Google Cloud Innovators program.',
    url: 'https://me.developers.google.com/badges/community/innovators/cloud/2021_member',
  },
  {
    spine: 'spine.004', platform: 'gdev', kind: 'Course Badge',
    spineTitle: '5-Day AI Agents Course', title: '5-Day AI Agents: Intensive Vibe Coding Course With Google',
    issuer: 'Google Developer Program', date: '19 Jun 2026',
    color: '8a3a1a', accent: '#f2c878',
    summary: 'Completed vibe coding projects from prototype to scalable, observable deployments, culminating in a capstone project.',
    url: 'https://me.developers.google.com/badges/events/cloud/five-day-ai-agents',
  },
  {
    spine: 'spine.003', platform: 'gdev', kind: 'Program Badge',
    spineTitle: 'Gemini Agent Ready', title: 'Gemini Agent Ready (GEAR)',
    issuer: 'Google Developer Program', date: '26 Feb 2026',
    color: '3a3a3a', accent: '#f2c878',
    summary: 'Hands-on training from prototyping to deploying secure, enterprise-grade Gemini agents with guidance from Google experts.',
    url: 'https://me.developers.google.com/badges/community/gear',
  },
  {
    spine: 'spine.002', platform: 'gdev', kind: 'Community',
    spineTitle: 'Cloud & NVIDIA Community', title: 'Google Cloud & NVIDIA Community Member',
    issuer: 'Google Developer Program', date: '12 Aug 2026',
    color: 'd8d0b8', accent: '#2f5a3a',
    summary: 'Member of the Google Cloud & NVIDIA developer community.',
    url: 'https://me.developers.google.com/badges/nvidia-developer',
  },
  {
    spine: 'spine.001', platform: 'gdev', kind: 'Community',
    spineTitle: 'Firebase Studio Community', title: 'Firebase Studio Developer Community',
    issuer: 'Google Developer Program', date: '2 Nov 2025',
    color: 'b5651d', accent: '#f2c878',
    summary: 'Member of the Firebase Studio Developer Community.',
    url: 'https://me.developers.google.com/badges/community/firebasestudio/firebase-studio',
  },
  {
    spine: 'spine', platform: 'gdev', kind: 'Community',
    spineTitle: 'GDG Cloud Bangkok', title: 'GDG Cloud Bangkok Member',
    issuer: 'Google Developer Program', date: '15 Jun 2026',
    color: 'c9a227', accent: '#1c1a16',
    summary: 'Member of Google Developer Group Cloud Bangkok.',
    url: 'https://me.developers.google.com/badges/community/gdg/chapter/member/gdg-cloud-bangkok',
  },

  // ---- Platform Index Volumes on lower shelf
  {
    spine: 'spine.007', platform: 'credly', kind: 'Skills Index', indexTab: 'skills',
    spineTitle: '32 Verified Skills', title: 'Credly Verified Skills Index (32 Skills)',
    issuer: 'Credly · Craig T. Burton', date: '2025–2026',
    color: '204a4a', accent: '#f2c878',
    summary: 'Full set of 32 verified AI, Google Cloud, ADK, Agent2Agent Protocol, Vertex AI, and LLM fine-tuning skills.',
    url: 'https://www.credly.com/users/craig-t-burton/skills',
  },
  {
    spine: 'spine.016', platform: 'credly', kind: 'Profile Folio',
    spineTitle: 'Credly Badge Folio', title: 'Credly Public Profile & Badges',
    issuer: 'Craig T. Burton', date: 'Live Profile',
    color: 'b5651d', accent: '#f2c878',
    summary: 'Complete verified Credly transcript for Craig Burton.',
    url: 'https://www.credly.com/users/craig-t-burton/badges/credly',
  },

  // ---- Remaining 12 Google Developer Program badges (upper shelf)
  {
    spine: 'spine.017', platform: 'gdev', kind: 'Community',
    spineTitle: 'Code Wiki', title: 'Code Wiki — Gemini CLI Extension',
    issuer: 'Google Developer Program', date: '17 Nov 2025',
    color: '3a3a3a', accent: '#f2c878',
    summary: 'Early access waitlist for the Code Wiki Gemini CLI extension.',
    url: 'https://me.developers.google.com/badges/community/sdlcagents/gca-agents',
  },
  {
    spine: 'spine.018', platform: 'gdev', kind: 'Community',
    spineTitle: 'GDG Bangkok Member', title: 'GDG Bangkok Member',
    issuer: 'Google Developer Program', date: '12 Nov 2025',
    color: '1f3d6b', accent: '#f2c878',
    summary: 'Member of Google Developer Group Bangkok.',
    url: 'https://me.developers.google.com/badges/community/gdg/chapter/member/gdg-bangkok',
  },
  {
    spine: 'spine.019', platform: 'gdev', kind: 'Activity',
    spineTitle: 'Chrome DevTools User', title: 'Chrome DevTools User',
    issuer: 'Google Developer Program', date: '3 Nov 2026',
    color: '204a4a', accent: '#f2c878',
    summary: 'Chrome DevTools active developer badge.',
    url: 'https://me.developers.google.com/badges/activity/chrome-devtools/chrome-devtools-user',
  },
  {
    spine: 'spine.020', platform: 'gdev', kind: 'Event',
    spineTitle: 'Google I/O 2026', title: 'I/O 2026 — Registered',
    issuer: 'Google Developer Program', date: '16 Apr 2026',
    color: 'b5651d', accent: '#f2c878',
    summary: 'Registered for the Google I/O 2026 digital developer event.',
    url: 'https://me.developers.google.com/badges/events/io/2026/registered',
  },
  {
    spine: 'spine.021', platform: 'gdev', kind: 'Recognition',
    spineTitle: 'Developer Explorer', title: 'Developer Explorer',
    issuer: 'Google Developer Program', date: '21 May 2026',
    color: '2f5a3a', accent: '#f2c878',
    summary: 'Exploring new features and products across Google’s developer ecosystem.',
    url: 'https://me.developers.google.com/badges/recognitions/actions',
  },
  {
    spine: 'spine.022', platform: 'gdev', kind: 'Recognition',
    spineTitle: 'Google Learning', title: 'Learning Recognition',
    issuer: 'Google Developer Program', date: '15 Jun 2026',
    color: '8a3a1a', accent: '#f2c878',
    summary: 'Completed learning activities across Google’s developer ecosystem.',
    url: 'https://me.developers.google.com/badges/recognitions/learnings',
  },
  {
    spine: 'spine.023', platform: 'gdev', kind: 'Community',
    spineTitle: 'Get Certified Ed. 3', title: 'Get Certified Edition 3',
    issuer: 'Google Developer Program', date: '23 Jul 2026',
    color: '6b2f5a', accent: '#f2c878',
    summary: 'Registered for Google Cloud Get Certified Edition 3.',
    url: 'https://me.developers.google.com/badges/community/get-certified/notification-edition-3',
  },
  {
    spine: 'spine.024', platform: 'gdev', kind: 'Community',
    spineTitle: 'Google Developer Group', title: 'Google Developer Group Member',
    issuer: 'Google Developer Program', date: '12 Nov 2025',
    color: 'c9a227', accent: '#1c1a16',
    summary: 'Joined a Google Developer Group.',
    url: 'https://me.developers.google.com/badges/community/gdg/member',
  },
  {
    spine: 'spine.025', platform: 'gdev', kind: 'Learning',
    spineTitle: 'Google Skills', title: 'Google Skills',
    issuer: 'Google Developer Program', date: '3 Nov 2025',
    color: '7a1f1f', accent: '#f2c878',
    summary: 'Earned on starting the Google Skills learning journey.',
    url: 'https://me.developers.google.com/badges/skillsboost/earned-badge',
  },
  {
    spine: 'spine.026', platform: 'gdev', kind: 'Community',
    spineTitle: 'GDG Discovery', title: 'Google Developer Group Discovery',
    issuer: 'Google Developer Program', date: '2 Nov 2025',
    color: 'd8d0b8', accent: '#1f3d6b',
    summary: 'Discovered and signed up for a Google Developer Group account.',
    url: 'https://me.developers.google.com/badges/community/gdg/discovery',
  },
  {
    spine: 'spine.027', platform: 'gdev', kind: 'Activity',
    spineTitle: 'Android Studio User', title: 'Android Studio User',
    issuer: 'Google Developer Program', date: '15 Oct 2025',
    color: '3a3a3a', accent: '#f2c878',
    summary: 'Android Studio developer badge.',
    url: 'https://me.developers.google.com/badges/activity/android/install-android-studio',
  },
  {
    spine: 'spine.028', platform: 'gdev', kind: 'Member',
    spineTitle: 'Google Developer Program', title: 'Joined the Google Developer Program',
    issuer: 'Google Developer Program', date: '16 Aug 2025',
    color: '1f3d6b', accent: '#f2c878',
    summary: 'Developer Advocate at CTB Digital Marketing — Samut Prakan, Thailand.',
    url: 'https://me.developers.google.com/badges/profile/created-profile',
  },

  // ---- Upper shelf wallet & profile folios
  {
    spine: 'spine.029', platform: 'accredible', kind: 'Wallet',
    spineTitle: 'Accredible Wallet', title: 'Craig Burton — Accredible Credentials Wallet',
    issuer: 'Accredible · Google Cloud APAC', date: 'Live Wallet',
    color: '204a4a', accent: '#f2c878',
    summary: 'Blockchain-verified Accredible certificate wallet.',
    url: 'https://www.credential.net/profile/craig-terence-burton/wallet',
  },
  {
    spine: 'spine.030', platform: 'gdev', kind: 'Profile Folio',
    spineTitle: 'g.dev/ctb-digital-marketing', title: 'Google Developer Program Profile',
    issuer: 'Craig Terence Burton', date: 'Live Profile · 19 Badges',
    color: 'b5651d', accent: '#f2c878',
    summary: 'Public Google Developer Program profile for Craig Terence Burton (CTB Digital Marketing).',
    url: 'https://g.dev/ctb-digital-marketing',
  },
];

// Visual spine appearances for the 3D bookshelf (decoupled from the credentials viewer).
export const SHELF_SPINES = {
  // Lower shelf (eye level)
  'spine':     { title: 'Dead Men', author: 'Stephen Leather', color: 'e4dfd2' },
  'spine.001': { title: 'The Drop', author: 'Michael Connelly', color: '9c2422' },
  'spine.002': { title: 'Vulcan 607', author: 'Rowland White', color: '2e343c' },
  'spine.003': { title: 'Michelin Guide: Bangkok', author: 'Michelin', color: 'b41e26' },
  'spine.004': { title: 'Ecstasy', author: 'Irvine Welsh', color: 'dfc024' },
  'spine.005': { title: 'A Short History of Nearly Everything', author: 'Bill Bryson', color: 'd2d6cc' },
  'spine.006': { title: 'Tao Te Ching', author: 'Lao Tzu', color: 'c8b48a' },
  'spine.007': { title: 'Fluke', author: 'James Herbert', color: '232830' },
  'spine.008': { title: 'Scary Smart', author: 'Mo Gawdat', color: '1b4d6b' },
  'spine.009': { title: 'Not a Lot of People Know That!', author: 'Michael Caine', color: '8a2626' },
  'spine.010': { title: 'Sapiens', author: 'Yuval Noah Harari', color: 'e6dcc6' },
  'spine.011': { title: 'The Art of Deception', author: 'Kevin Mitnick', color: '1c1e24' },
  'spine.012': { title: 'Mr Nice', author: 'Howard Marks', color: 'e2dacc' },
  'spine.013': { title: 'Trainspotting', author: 'Irvine Welsh', color: '1b1b1e' },
  'spine.014': { title: 'Glue', author: 'Irvine Welsh', color: 'dc8634' },
  'spine.015': { title: 'Reading and Writing Thai', author: 'S. Burusphat', color: '2b6b48' },
  'spine.016': { title: 'Goodfellas', author: 'Nicholas Pileggi', color: '26262a' },
  // Upper shelf
  'spine.017': { title: 'Porno', author: 'Irvine Welsh', color: 'd9a4a1' },
  'spine.018': { title: 'The Bedroom Secrets of the Master Chefs', author: 'Irvine Welsh', color: '1f3b6e' },
  'spine.019': { title: 'The Acid House', author: 'Irvine Welsh', color: 'cbd2c6' },
  'spine.020': { title: 'The Beatles: Tune In', author: 'Mark Lewisohn', color: '18181c' },
  'spine.021': { title: 'Blessed', author: 'George Best', color: '9ea4aa' },
  'spine.022': { title: 'The Kite Runner', author: 'Khaled Hosseini', color: '3d3528' },
  'spine.023': { title: 'Vernon God Little', author: 'DBC Pierre', color: '8e302c' },
  'spine.024': { title: 'Tales of the City', author: 'Armistead Maupin', color: '1b2130' },
  'spine.025': { title: 'The Shaft', author: 'Alex Graham', color: '222840' },
  'spine.026': { title: 'The Girl Who Walked Off the Moon', author: 'Carlo Ortu', color: 'dde4ec' },
  'spine.027': { title: 'Maybe the Moon', author: 'Armistead Maupin', color: '1b284c' },
  'spine.028': { title: 'Digital Fortress', author: 'Dan Brown', color: '3c628a' },
};

export const BOOKS_BY_SPINE = Object.fromEntries(BOOKS.map(b => [b.spine, b]));

const PLATFORM_LABEL = { credly: 'CREDLY', accredible: 'ACCREDIBLE', gdev: 'GOOGLE DEV' };

function wrapLines(ctx, text, maxW) {
  const words = text.split(' '), out = [''];
  for (const w of words) {
    const next = (out[out.length - 1] + ' ' + w).trim();
    if (ctx.measureText(next).width > maxW && out[out.length - 1]) out.push(w);
    else out[out.length - 1] = next;
  }
  return out;
}

// Hand-drawn 1990 clothbound bookplate cover for the selected credential.
function drawCover(book) {
  const cv = document.createElement('canvas');
  cv.width = 420; cv.height = 560;
  cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', book.title + ' — ' + book.issuer);
  const c = cv.getContext('2d');
  const light = ['c9a227', 'd8d0b8'].includes(book.color);
  const ink = light ? '#1c1a16' : '#f1e6cc';
  const foil = book.accent || '#f2c878';

  // Cloth binding base + subtle spine crease
  c.fillStyle = '#' + book.color;
  c.fillRect(0, 0, 420, 560);
  const g = c.createLinearGradient(0, 0, 420, 0);
  g.addColorStop(0, 'rgba(0,0,0,0.42)');
  g.addColorStop(0.07, 'rgba(255,255,255,0.08)');
  g.addColorStop(0.11, 'rgba(0,0,0,0.22)');
  g.addColorStop(0.14, 'rgba(255,255,255,0.05)');
  g.addColorStop(0.95, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.32)');
  c.fillStyle = g; c.fillRect(0, 0, 420, 560);

  // Subtle cloth weave
  c.fillStyle = 'rgba(255,250,235,0.035)';
  for (let y = 0; y < 560; y += 4) c.fillRect(0, y, 420, 1);
  for (let x = 0; x < 420; x += 4) c.fillRect(x, 0, 1, 560);

  // Foil double border
  c.strokeStyle = foil; c.globalAlpha = 0.8;
  c.lineWidth = 2; c.strokeRect(52, 28, 336, 504);
  c.lineWidth = 1; c.strokeRect(60, 36, 320, 488);
  c.globalAlpha = 1;

  // Header band
  c.fillStyle = foil; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `bold 15px ${SANS}`;
  c.fillText(`${PLATFORM_LABEL[book.platform]}  ·  ${book.kind.toUpperCase()}`, 220, 68);
  c.globalAlpha = 0.45; c.fillRect(96, 86, 248, 1); c.globalAlpha = 1;

  // Emblem medallion
  c.save(); c.translate(220, 152);
  c.strokeStyle = foil; c.fillStyle = foil; c.lineWidth = 2;
  c.beginPath(); c.arc(0, 0, 36, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(0, 0, 29, 0, Math.PI * 2); c.globalAlpha = 0.45; c.stroke(); c.globalAlpha = 1;
  if (book.platform === 'credly') {
    // 8-point certification seal
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8, r = i % 2 ? 11 : 21;
      if (i === 0) c.moveTo(Math.cos(a) * r, Math.sin(a) * r); else c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath(); c.fill();
  } else if (book.platform === 'accredible') {
    // Ribbon seal
    c.beginPath(); c.arc(0, -4, 15, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(-9, 8); c.lineTo(-13, 25); c.lineTo(-4, 19); c.lineTo(0, 26); c.lineTo(4, 19); c.lineTo(13, 25); c.lineTo(9, 8); c.fill();
  } else {
    // Developer brackets < / >
    c.font = `bold 24px ${TYPE}`;
    c.fillText('</>', 0, 2);
  }
  c.restore();

  // Cream bookplate title panel
  c.fillStyle = '#efe7d2';
  c.fillRect(80, 214, 280, 192);
  c.strokeStyle = 'rgba(30,22,14,0.35)'; c.lineWidth = 1;
  c.strokeRect(86, 220, 268, 180);

  c.fillStyle = '#181410';
  let size = 26;
  let lines;
  do {
    c.font = `600 ${size}px ${SERIF}`;
    lines = wrapLines(c, book.title, 244);
    size -= 2;
  } while (lines.length > 5 && size >= 15);
  const lh = (size + 2) * 1.22;
  const y0 = 310 - ((lines.length - 1) * lh) / 2;
  lines.slice(0, 5).forEach((ln, i) => c.fillText(ln, 220, y0 + i * lh));

  // Issuer & date below bookplate
  c.fillStyle = ink;
  c.font = `bold 16px ${SANS}`;
  c.fillText(book.issuer.toUpperCase(), 220, 444);
  c.font = `14px ${TYPE}`; c.globalAlpha = 0.82;
  c.fillText(book.date, 220, 470);
  c.globalAlpha = 0.55;
  c.font = `12px ${TYPE}`;
  c.fillText('EX LIBRIS  ·  CRAIG BURTON', 220, 506);
  c.globalAlpha = 1;
  return cv;
}

export function makeBookshelf() {
  const dlg = document.getElementById('bookshelf');
  const get = id => document.getElementById(id);
  let filter = 'all';
  let current = 0;

  const visible = () => filter === 'all' ? BOOKS : BOOKS.filter(b => b.platform === filter);

  function renderDetail(book) {
    const list = visible();
    const idx = list.indexOf(book);
    current = idx >= 0 ? idx : 0;
    const active = list[current] || BOOKS[0];
    get('bookTitle').textContent = `${PLATFORM_LABEL[active.platform]} · ${active.kind}`;
    get('bookCount').textContent = `${current + 1} / ${list.length}`;
    get('bookCover').replaceChildren(drawCover(active));
    get('bookName').textContent = active.title;
    get('bookMeta').textContent = [active.issuer, active.date, active.level].filter(Boolean).join('  ·  ');
    get('bookSummary').textContent = active.summary;
    const link = get('bookVerify');
    link.href = active.url;
    link.textContent = active.platform === 'credly' ? 'Verify on Credly ↗'
      : active.platform === 'accredible' ? 'Verify on Accredible ↗'
      : 'View on Google Developers ↗';
    get('bookStrip').querySelectorAll('button').forEach(btn => {
      btn.setAttribute('aria-current', btn.dataset.spine === active.spine ? 'true' : 'false');
    });
  }

  function renderShelf() {
    const isSkills = filter === 'skills';
    get('bookCard').hidden = isSkills;
    get('bookNav').hidden = isSkills;
    get('bookSkills').hidden = !isSkills;
    get('bookTabs').querySelectorAll('button').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.tab === filter));
    });
    if (isSkills) {
      get('bookTitle').textContent = `CREDLY · ${SKILLS.length} VERIFIED SKILLS`;
      const grid = get('skillTags');
      if (!grid.childElementCount) {
        for (const s of SKILLS) {
          const span = document.createElement('span');
          span.textContent = s;
          grid.append(span);
        }
      }
      return;
    }
    const list = visible();
    const strip = get('bookStrip');
    strip.replaceChildren();
    list.forEach((b, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.spine = b.spine;
      btn.style.setProperty('--spine', '#' + b.color);
      btn.textContent = b.spineTitle;
      btn.title = `${b.title} (${b.issuer})`;
      btn.onclick = () => renderDetail(list[i]);
      strip.append(btn);
    });
    renderDetail(list[Math.min(current, list.length - 1)] || list[0]);
  }

  // Build tabs and verified profile footer once
  const tabs = [
    ['all', `All (${BOOKS.length})`],
    ['credly', `Credly (${BOOKS.filter(b => b.platform === 'credly').length})`],
    ['accredible', `Accredible (${BOOKS.filter(b => b.platform === 'accredible').length})`],
    ['gdev', `Google Dev (${BOOKS.filter(b => b.platform === 'gdev').length})`],
    ['skills', `Skills (${SKILLS.length})`],
  ];
  for (const [id, label] of tabs) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.tab = id; b.textContent = label;
    b.onclick = () => { filter = id; current = 0; renderShelf(); };
    get('bookTabs').append(b);
  }
  const foot = get('bookProfiles');
  for (const p of PROFILES) {
    const a = document.createElement('a');
    a.href = p.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.textContent = p.label + ' ↗';
    foot.append(a);
  }

  get('bookPrev').onclick = () => { const list = visible(); renderDetail(list[(current - 1 + list.length) % list.length]); };
  get('bookNext').onclick = () => { const list = visible(); renderDetail(list[(current + 1) % list.length]); };
  dlg.onkeydown = e => {
    if (filter === 'skills') return;
    const list = visible();
    if (e.key === 'ArrowLeft') renderDetail(list[(current - 1 + list.length) % list.length]);
    if (e.key === 'ArrowRight') renderDetail(list[(current + 1) % list.length]);
  };

  renderShelf();
  return {
    open(book) {
      if (book && book.indexTab === 'skills') {
        filter = 'skills';
        renderShelf();
      } else {
        filter = 'all';
        current = book ? Math.max(0, BOOKS.indexOf(book)) : 0;
        renderShelf();
        if (book) renderDetail(book);
      }
      if (!dlg.open) dlg.showModal();
    },
  };
}
