/* hima.ipynb: a portfolio that runs like a notebook. No dependencies. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const sleep = ms => new Promise(r => setTimeout(r, reduced ? 0 : ms));
const GH = "https://github.com/PENUMARTHIHIMAVARSHINI/";

/* ---------------- data ---------------- */
const DOMAINS = {
  speech: { label: "Speech & Audio", color: "var(--teal)" },
  nlp:    { label: "NLP & LLM Safety", color: "var(--violet)" },
  vision: { label: "Vision & OCR", color: "var(--rose)" },
  build:  { label: "Data, Math & Web", color: "var(--blue)" },
};
const PROJECTS = [
  { n: "Dementia Detection", d: "speech", x: 20, y: 30, repo: "Dementia-", desc: "Detecting dementia from speech signals. It grew into my research on multimodal prototypical few-shot learning, accepted as a poster at AAIC 2026 in London." },
  { n: "Multimodal Speech Research", d: "speech", x: 30, y: 22, repo: "Speech-Processing-Journal-Project", desc: "Journal-track speech processing work that combines acoustic and linguistic signals in one model." },
  { n: "Speech Processing (End-Sem)", d: "speech", x: 14, y: 42, repo: "Speech-Processing-End-Sem-Project", desc: "End-semester speech processing project: feature extraction, modelling and evaluation on real audio." },
  { n: "Auralize: Text to Tune", d: "speech", x: 37, y: 40, repo: "Auralize-Text-to-Tune", desc: "Generates music from a text prompt, using audio from the Song Describer Dataset. It classifies genre first, then filters noise from the output." },
  { n: "Prompt-Injection Defense", d: "nlp", x: 74, y: 22, repo: "Provenance-gated-pi-defense", desc: "HMAC-based provenance gating plus a lightweight statistical detector for prompt-injection defense in LLM agents. Evaluated leave-one-benchmark-out, with calibration and a DeBERTa baseline." },
  { n: "Resume Screening with NLP", d: "nlp", x: 63, y: 33, repo: "ResumeScreeningUsingNLP", desc: "An NLP pipeline that reads résumés and sorts them by role, so screening starts from signal and not from a pile." },
  { n: "AI Job Recommendation", d: "nlp", x: 82, y: 36, wip: true, desc: "In progress: a platform that matches people to roles using embeddings of skills and job descriptions." },
  { n: "Dogri OCR", d: "vision", x: 24, y: 72, desc: "OCR for Dogri, a low-resource language, with deep learning. Peer reviewed and presented at an international conference." },
  { n: "Historical Script Recognition", d: "vision", x: 36, y: 81, wip: true, desc: "In progress: deep learning models that read historical scripts, extending the low-resource OCR work." },
  { n: "Parametric Curve Recovery", d: "build", x: 70, y: 66, repo: "Flam_AI_R-D_Assignment", desc: "Recovered θ, M and X of a parametric curve from 1,500 unordered points. Spotting a hidden 2D rotation turned it into a 3-parameter least-squares fit, with mean L1 error around 1e-5." },
  { n: "Huffman Compression", d: "build", x: 59, y: 78, repo: "image-and-text-compression-using-huffman-algorithm", desc: "Image and text compression with Huffman coding, built in Java as a data-structures project." },
  { n: "Mindful Moments", d: "build", x: 84, y: 74, repo: "MINDFULMOMENTS", live: "https://midfulmoments.vercel.app", desc: "A calm, image-led web experience where illustrated hotspots lead to each page. Live on Vercel." },
  { n: "Weather Website", d: "build", x: 78, y: 86, repo: "Weather-website", desc: "A small weather app in HTML, CSS and JS that calls a live weather API." },
  { n: "Casca (Nand2Tetris)", d: "build", x: 66, y: 89, repo: "Casca", desc: "Nand2Tetris course project: building a computer from logic gates up to a working software stack." },
];
const TIMELINE = [
  { when: "2024–25", t: "First Rank, Academic Excellence", s: "Amrita Vishwa Vidyapeetham, Bengaluru", loss: .86 },
  { when: "Jul 2025", t: "Vice President, NSDC AVV-B", s: "Led the student chapter until Aug 2026", loss: .66 },
  { when: "2025–26", t: "Overall Champions, Inter-Department", s: "As Vice Captain of the AI department", loss: .52 },
  { when: "Jun 2026", t: "Data Engineering Intern, Fidelity Investments", s: "Jun to Aug 2026: data pipelines at enterprise scale", loss: .36 },
  { when: "2026", t: "Poster at AAIC 2026, London", s: "Abstract published in Alzheimer's & Dementia (Q1)", loss: .24 },
  { when: "now", t: "Final-year B.Tech AI", s: "Open to AI Engineer and Data Engineer roles", loss: .15 },
];
const STACK = ["Python","PyTorch","TensorFlow","scikit-learn","Hugging Face","OpenCV","Jupyter","pandas","NumPy","Spark","Kafka","AWS","Docker","FastAPI","React","Next.js","Node.js","TypeScript","JavaScript","Java","C++","Git"];
const ATTN = {
  speech_audio: { Python: 90, PyTorch: 85, TensorFlow: 55, NumPy: 70, Jupyter: 75, "scikit-learn": 50 },
  nlp_llm:      { Python: 85, "Hugging Face": 95, PyTorch: 75, "scikit-learn": 55, FastAPI: 40 },
  vision_ocr:   { OpenCV: 90, TensorFlow: 80, PyTorch: 60, NumPy: 60, Python: 70 },
  data_eng:     { Spark: 95, Kafka: 90, AWS: 80, Docker: 65, pandas: 90, Python: 75 },
  ship_it:      { React: 70, "Next.js": 65, "Node.js": 55, TypeScript: 60, JavaScript: 70, FastAPI: 75, Docker: 70, Git: 80 },
  cs_core:      { Java: 85, "C++": 80, Git: 60, Python: 50 },
};
const NOTES = [
  { id: "about", text: "Hima Varshini is a final-year B.Tech Artificial Intelligence student at Amrita Vishwa Vidyapeetham, Bengaluru. She is an AI and data engineer who takes ideas from a research notebook to a deployable system." },
  { id: "fidelity", text: "She was a Data Engineering Intern at Fidelity Investments from June to August 2026, working on data pipelines and data engineering at enterprise scale." },
  { id: "dementia", text: "Her research Multimodal Prototypical Few-shot Learning for Dementia Detection From Speech Signal was accepted as a poster at AAIC 2026 in London, with the abstract published in Alzheimer's & Dementia, a Q1 journal." },
  { id: "dogri", text: "Her research paper Exploring OCR for the Low-Resource Dogri Language: A Deep Learning Approach was peer reviewed and presented at an international conference. It covers vision, text recognition and low-resource languages." },
  { id: "focus", text: "She currently works on speech-based health signals, historical script recognition and generative AI. An AI job recommendation platform is in progress." },
  { id: "skills", text: "Her toolbox: Python, PyTorch, TensorFlow, scikit-learn, Hugging Face, OpenCV, pandas, NumPy, Apache Spark, Kafka, AWS, Docker, FastAPI, React, Next.js, Java and C++." },
  { id: "awards", text: "Awards: First Rank for Academic Excellence 2024-25 at Amrita Vishwa Vidyapeetham, and Overall Champions in the 2025-26 inter-department championship as Vice Captain of the AI department." },
  { id: "leadership", text: "Leadership: she was Vice President of NSDC AVV-B from July 2025 to August 2026, leading the student chapter and its events." },
  { id: "certs", text: "Certifications: Cisco AI Technical Practitioner, IBM Generative AI in Action, Google Cloud Cybersecurity and Cisco Introduction to Data Science." },
  { id: "pidefense", text: "Prompt injection defense project: HMAC cryptographic provenance gating plus a lightweight statistical detector to protect LLM agents, with leave-one-benchmark-out evaluation, calibration and a DeBERTa baseline. Security for AI." },
  { id: "auralize", text: "Auralize Text to Tune generates music from text using the Song Describer Dataset. It classifies the genre, then filters noise. A generative audio project." },
  { id: "curve", text: "Parametric curve recovery: she found theta, M and X from 1500 unordered points by noticing a hidden 2D rotation, which turned it into a three-parameter nonlinear least squares problem with differential evolution. Maths and optimisation." },
  { id: "learning", text: "She is currently learning LLM workflows and prompt-driven applications, distributed data processing and pipeline orchestration, and MLOps deployment and monitoring." },
  { id: "hire", text: "She is open to AI Engineer and Data Engineer roles and research collaborations. Contact her by email at himapenumarthi@gmail.com or on LinkedIn." },
  { id: "location", text: "She is based in Bengaluru, India." },
  { id: "web", text: "Web projects include Mindful Moments, live on Vercel, and a weather website. She builds frontends with React, Next.js and plain HTML, CSS and JavaScript." },
];
const SYN = {
  work: "experience intern fidelity", job: "role intern hire", jobs: "role hire", hire: "hire open role", hiring: "hire open role",
  experience: "intern fidelity vice president", internship: "intern fidelity", company: "fidelity", paper: "research", papers: "research paper",
  publication: "research paper", published: "research paper presented conference", publish: "research paper presented", research: "research paper presented", publications: "research paper", study: "student amrita", college: "amrita student", university: "amrita student",
  degree: "b.tech student", education: "student amrita", where: "based bengaluru", live: "based bengaluru", city: "bengaluru",
  email: "contact email", reach: "contact email linkedin", contact: "contact email linkedin", tech: "toolbox skills", stack: "toolbox",
  skills: "toolbox", tools: "toolbox", language: "toolbox python java", languages: "toolbox python java", award: "awards rank",
  achievement: "awards rank champions", achievements: "awards rank champions", music: "auralize music", security: "prompt injection security",
  llm: "llm prompt agents", ai: "artificial intelligence ai", speech: "speech dementia", audio: "speech music audio",
  ocr: "ocr dogri", lead: "leadership vice president", leadership: "leadership vice president", club: "nsdc vice president",
  math: "maths optimisation curve", certificate: "certifications", certificates: "certifications", certified: "certifications",
};
const STOP = new Set("a an the is are was were be her she he his him i me my you your of to in on at for and or with by from what which who whom how does do did has have had can could about tell any some it its this that as into than then there their them they".split(" "));

/* ---------------- syntax highlight ---------------- */
function highlight(code) {
  const re = /(#.*$)|("(?:[^"\\]|\\.)*")|\b(from|import|def|return|for|in|if|else|True|False|None)\b|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_]\w*)(?=\()|([=+\-*/<>])/gm;
  let out = "", last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index));
    const cls = m[1] ? "com" : m[2] ? "str" : m[3] ? "kw" : m[4] ? "num" : m[5] ? "fn" : "op";
    out += `<span class="t-${cls}">${esc(m[0])}</span>`;
    last = re.lastIndex;
  }
  return out + esc(code.slice(last));
}
$$(".src code").forEach(c => { c.innerHTML = highlight(c.textContent); });

/* ---------------- renderers ---------------- */
const R = {};

R.summary = o => {
  o.innerHTML = `<div class="prof fade">
    <img src="assets/hima.jpg" alt="Portrait of Hima Varshini" width="150" height="188">
    <div>
      <table class="kv"><tbody>
        <tr><th>name</th><td>Penumarthi Hima Varshini</td></tr>
        <tr><th>role</th><td>AI &amp; Data Engineer</td></tr>
        <tr><th>education</th><td>B.Tech AI (final year), Amrita Vishwa Vidyapeetham</td></tr>
        <tr><th>last_role</th><td>Data Engineering Intern, Fidelity Investments</td></tr>
        <tr><th>working_on</th><td>speech-based health signals · historical script recognition · GenAI</td></tr>
        <tr><th>open_to</th><td><div class="chips"><span class="chip">AI Engineer</span><span class="chip">Data Engineer</span><span class="chip">Research collabs</span></div></td></tr>
      </tbody></table>
      <p class="dtype">Engineer(name='hima', city='bengaluru', dtype=curious, shape=(research, product))</p>
    </div></div>`;
};

R.timeline = o => {
  const W = 640, H = 260, L = 44, Rr = 20, T = 18, B = 40;
  const xs = TIMELINE.map((_, i) => L + i * (W - L - Rr) / (TIMELINE.length - 1));
  const ys = TIMELINE.map(p => T + (1 - p.loss) * (H - T - B));
  const yv = TIMELINE.map((p, i) => T + (1 - Math.min(.98, p.loss + .07 + (i % 2 ? .04 : -.01))) * (H - T - B));
  const smooth = (X, Y) => X.map((x, i) => {
    if (!i) return `M${x},${Y[i]}`;
    const cx = (X[i - 1] + x) / 2;
    return `C${cx},${Y[i - 1]} ${cx},${Y[i]} ${x},${Y[i]}`;
  }).join(" ");
  const d = smooth(xs, ys), dv = smooth(xs, yv);
  const grid = [0, .25, .5, .75, 1].map(f => {
    const y = T + f * (H - T - B);
    return `<line x1="${L}" x2="${W - Rr}" y1="${y}" y2="${y}"/><text class="ax" x="${L - 8}" y="${y + 4}" text-anchor="end">${(1 - f).toFixed(2)}</text>`;
  }).join("");
  o.innerHTML = `<div class="fade">
    <div class="legend"><span><i></i>train_loss (me)</span><span><i class="v"></i>val_loss (real world)</span></div>
    <svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Milestones plotted as a falling loss curve">
      <defs><linearGradient id="lossfill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--sig)" stop-opacity=".18"/><stop offset="1" stop-color="var(--sig)" stop-opacity="0"/></linearGradient></defs>
      <g class="grid">${grid}</g>
      <path class="area" d="${d} L${xs.at(-1)},${H - B} L${xs[0]},${H - B} Z"/>
      <path class="val" d="${dv}"/>
      <path class="curve" d="${d}"/>
      ${TIMELINE.map((p, i) => `<text class="ax" x="${xs[i]}" y="${H - 14}" text-anchor="middle">${p.when}</text>`).join("")}
      ${TIMELINE.map((p, i) => `<g class="pt" tabindex="0" role="button" data-i="${i}" aria-label="${esc(p.when + ": " + p.t)}"><circle cx="${xs[i]}" cy="${ys[i]}" r="7"/></g>`).join("")}
    </svg>
    <div class="anno" aria-live="polite"></div></div>`;
  const curve = $(".curve", o);
  if (!reduced && curve.getTotalLength) {
    const len = curve.getTotalLength();
    curve.style.strokeDasharray = len; curve.style.strokeDashoffset = len;
    curve.getBoundingClientRect();
    curve.style.transition = "stroke-dashoffset 1.2s ease"; curve.style.strokeDashoffset = 0;
  }
  const anno = $(".anno", o), pts = $$(".pt", o);
  const pick = i => {
    pts.forEach(p => p.classList.toggle("on", +p.dataset.i === i));
    const p = TIMELINE[i];
    anno.innerHTML = `<span class="when">epoch ${i + 1} · ${esc(p.when)} · loss ${p.loss.toFixed(2)}</span><b>${esc(p.t)}</b><span>${esc(p.s)}</span>`;
  };
  pts.forEach(p => {
    p.addEventListener("click", () => pick(+p.dataset.i));
    p.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); pick(+p.dataset.i); } });
  });
  pick(TIMELINE.length - 2);
};

R.projects = o => {
  const blobs = Object.entries(DOMAINS).map(([k, v]) => {
    const ps = PROJECTS.filter(p => p.d === k);
    const cx = ps.reduce((a, p) => a + p.x, 0) / ps.length, cy = ps.reduce((a, p) => a + p.y, 0) / ps.length;
    return `<div class="blob" style="left:${cx - 18}%;top:${cy - 20}%;width:36%;height:40%;background:${v.color}"></div>
      <div class="clab" style="left:${cx}%;top:${cy < 50 ? cy - 16 : cy + 15}%;color:${v.color}">${v.label}</div>`;
  }).join("");
  o.innerHTML = `<div class="scat fade">
    <div class="plane" role="group" aria-label="Projects scatter plot">${blobs}
      ${PROJECTS.map((p, i) => `<button class="dot${p.wip ? " wip" : ""}" style="left:${p.x}%;top:${p.y}%;color:${DOMAINS[p.d].color}" data-i="${i}" data-n="${esc(p.n)}" aria-label="${esc(p.n)}"></button>`).join("")}
    </div>
    <div class="pcard" aria-live="polite"></div>
    <ul class="plist" aria-label="All projects">${PROJECTS.map((p, i) => `<li><button data-i="${i}" style="color:${DOMAINS[p.d].color}"><i></i><span>${esc(p.n)}</span></button></li>`).join("")}</ul>
  </div>`;
  const card = $(".pcard", o);
  const pick = i => {
    const p = PROJECTS[i], dm = DOMAINS[p.d];
    $$("[data-i]", o).forEach(b => b.classList.toggle("on", +b.dataset.i === i));
    const links = [p.repo && `<a href="${GH + p.repo}" target="_blank" rel="noopener">repo ↗</a>`, p.live && `<a href="${p.live}" target="_blank" rel="noopener">live ↗</a>`].filter(Boolean).join("");
    card.innerHTML = `<span class="dom" style="color:${dm.color}"><i></i>${dm.label}${p.wip ? " · in progress" : ""}</span>
      <h3>${esc(p.n)}</h3><p>${esc(p.desc)}</p><div class="links">${links || '<span style="color:var(--mute)">no public repo yet</span>'}</div>`;
  };
  $$("button[data-i]", o).forEach(b => b.addEventListener("click", () => pick(+b.dataset.i)));
  $$(".dot", o).forEach((d, i) => setTimeout(() => d.classList.add("in"), reduced ? 0 : 60 * i));
  pick(0);
};

R.papers = o => {
  o.innerHTML = `<div class="fade"><ol class="pap">
    <li><span class="ix">[0]</span><div><b>Multimodal Prototypical Few-shot Learning for Dementia Detection From Speech Signal</b>
      <div class="venue"><span class="badge">AAIC 2026 · London</span><span class="badge">poster</span><span class="badge t">Alzheimer's &amp; Dementia · Q1</span></div></div></li>
    <li><span class="ix">[1]</span><div><b>Exploring OCR for the Low-Resource Dogri Language: A Deep Learning Approach</b>
      <div class="venue"><span class="badge">International conference</span><span class="badge t">peer reviewed</span></div></div></li>
  </ol>
  <div class="awards"><span class="t-com"># also returned:</span><ul>
    <li>Certified: Cisco AI Technical Practitioner · IBM Generative AI in Action · Google Cloud Cybersecurity · Cisco Introduction to Data Science</li>
  </ul></div></div>`;
};

R.stack = o => {
  const qs = Object.keys(ATTN);
  o.innerHTML = `<div class="att fade">
    <div class="qrow" role="group" aria-label="Domains">${qs.map(q => `<button class="q" data-q="${q}" aria-pressed="false">${q}</button>`).join("")}</div>
    <div class="krow">${STACK.map(k => `<span class="k" data-k="${esc(k)}">${esc(k)}</span>`).join("")}</div>
    <p class="note">weights are a sketch of where each tool shows up in my work, not a benchmark</p></div>`;
  const att = $(".att", o), ks = $$(".k", o), qb = $$(".q", o);
  let locked = null;
  const show = q => {
    att.classList.toggle("lit", !!q);
    qb.forEach(b => { const on = b.dataset.q === q; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    ks.forEach(k => { const w = q ? ATTN[q][k.dataset.k] || 0 : 0; k.classList.toggle("hit", w > 0); k.style.setProperty("--w", Math.round(w * .45)); k.title = w ? `attention ${(w / 100).toFixed(2)}` : ""; });
  };
  qb.forEach(b => {
    b.addEventListener("mouseenter", () => show(b.dataset.q));
    b.addEventListener("mouseleave", () => show(locked));
    b.addEventListener("click", () => { locked = locked === b.dataset.q ? null : b.dataset.q; show(locked); });
  });
  locked = "speech_audio"; show(locked);
};

/* tiny TF-IDF retriever */
const stem = w => w.replace(/(ing|ies|ed|es|s)$/, m => m === "ies" ? "y" : "").replace(/'s$/, "");
const tok = s => s.toLowerCase().replace(/[^a-z0-9+.\s-]/g, " ").split(/[\s-]+/).map(w => w.replace(/\.$/, "")).filter(w => w && !STOP.has(w)).map(stem);
const DOCS = NOTES.map(n => ({ ...n, toks: tok(n.text) }));
const DF = {};
DOCS.forEach(d => new Set(d.toks).forEach(t => (DF[t] = (DF[t] || 0) + 1)));
const idf = t => Math.log(1 + DOCS.length / (1 + (DF[t] || 0)));
const vec = toks => { const v = {}; toks.forEach(t => (v[t] = (v[t] || 0) + 1)); for (const t in v) v[t] *= idf(t); return v; };
DOCS.forEach(d => (d.v = vec(d.toks)));
const cos = (a, b) => { let dot = 0, na = 0, nb = 0; for (const t in a) { na += a[t] ** 2; if (b[t]) dot += a[t] * b[t]; } for (const t in b) nb += b[t] ** 2; return na && nb ? dot / Math.sqrt(na * nb) : 0; };
function retrieve(q) {
  const raw = q.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/);
  const expanded = raw.concat(raw.flatMap(w => (SYN[w] || "").split(" "))).join(" ");
  const qv = vec(tok(expanded));
  return DOCS.map(d => ({ d, s: cos(qv, d.v) })).sort((a, b) => b.s - a.s).slice(0, 3);
}

R.ask = o => {
  const sugg = ["What research has she published?", "Where did she intern?", "What's her tech stack?", "Is she open to roles?", "Any awards?", "What is she learning now?"];
  o.innerHTML = `<div class="fade">
    <form class="askform"><label for="q">Question</label>
      <input id="q" autocomplete="off" placeholder="question: e.g. what did she do at Fidelity?" maxlength="160">
      <button type="submit">ask()</button></form>
    <div class="sugg">${sugg.map(s => `<button type="button">${esc(s)}</button>`).join("")}</div>
    <div class="ans" aria-live="polite"></div></div>`;
  const f = $("form", o), inp = $("input", o), ans = $(".ans", o);
  const go = q => {
    q = q.trim(); if (!q) return;
    const t0 = performance.now(), hits = retrieve(q), ms = (performance.now() - t0).toFixed(2);
    const good = hits.filter(h => h.s > 0.08);
    const answer = good.length
      ? good.slice(0, good[1] && good[1].s > good[0].s * 0.75 ? 2 : 1).map(h => h.d.text).join(" ")
      : "Nothing in my notes matches that yet. Try asking about research, Fidelity, skills, awards or how to reach me, or just email me.";
    ans.innerHTML = `<p class="meta">&gt;&gt;&gt; rag.ask(${esc(JSON.stringify(q))}) · retrieved ${hits.length} chunks in ${ms} ms</p>
      <div class="a">${esc(answer)}</div>
      <div class="hits">${hits.map(h => `<div class="hit"><span class="score">${h.s.toFixed(3)}<i style="width:${Math.max(4, h.s * 100)}%"></i></span><span class="tx"><b>${h.d.id}</b>${esc(h.d.text.slice(0, 110))}…</span></div>`).join("")}</div>`;
  };
  f.addEventListener("submit", e => { e.preventDefault(); go(inp.value); });
  $$(".sugg button", o).forEach(b => b.addEventListener("click", () => { inp.value = b.textContent; go(b.textContent); }));
};

R.contact = o => {
  o.innerHTML = `<div class="fade"><div class="ct">
    <a href="mailto:himapenumarthi@gmail.com"><small>email</small><span>himapenumarthi@gmail.com</span></a>
    <a href="https://www.linkedin.com/in/penumarthi-hima-varshini/" target="_blank" rel="noopener"><small>linkedin</small><span>in/penumarthi-hima-varshini ↗</span></a>
    <a href="${GH}" target="_blank" rel="noopener"><small>github</small><span>@PENUMARTHIHIMAVARSHINI ↗</span></a>
    <a href="https://penumarthihimavarshini.github.io/Penumarthi_Hima_Varshini_Resume.pdf" target="_blank" rel="noopener"><small>résumé</small><span>Download PDF ↗</span></a>
  </div><p class="ret">Out: <b>{'status': 200, 'reply_within': '48h', 'coffee': True}</b></p></div>`;
};

/* ---------------- kernel ---------------- */
let count = 0, busy = 0, queue = Promise.resolve();
const kstate = $("#kstate");
const setBusy = d => { busy += d; document.body.classList.toggle("busy", busy > 0); kstate.textContent = `hima-kernel · ${busy > 0 ? "busy" : "idle"}`; };
const cells = $$(".cell.code");

async function exec(cell) {
  const out = $(".out", cell), cnt = $(".cnt", cell);
  cell.classList.remove("ran"); cell.classList.add("running"); cnt.textContent = "In [*]:"; setBusy(1);
  out.innerHTML = `<div class="tqdm"><span>running</span><span class="bar"><i></i></span><span class="pc">0%</span></div>`;
  const bar = $(".bar i", out), pc = $(".pc", out);
  for (let p = 0; p <= 100; p += 20) { bar.style.width = p + "%"; pc.textContent = p + "%"; await sleep(55); }
  R[cell.dataset.out](out);
  count += 1; cnt.textContent = `In [${count}]:`;
  cell.classList.remove("running"); cell.classList.add("ran"); cell.dataset.ran = "1"; setBusy(-1);
}
const run = cell => (queue = queue.then(() => exec(cell)));
const runAll = () => cells.forEach(run);

const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting && !e.target.dataset.ran && !e.target.dataset.queued) { e.target.dataset.queued = "1"; io.unobserve(e.target); run(e.target); }
}), { threshold: 0.2 });
cells.forEach(c => io.observe(c));

$("#runAll").addEventListener("click", () => { cells.forEach(c => { c.dataset.queued = "1"; io.unobserve(c); }); runAll(); });
$("#restart").addEventListener("click", () => {
  queue = queue.then(async () => {
    count = 0;
    cells.forEach(c => { c.classList.remove("ran", "running"); delete c.dataset.ran; delete c.dataset.queued; $(".out", c).innerHTML = ""; $(".cnt", c).textContent = "In [ ]:"; });
    kstate.textContent = "hima-kernel · restarting"; await sleep(400); kstate.textContent = "hima-kernel · idle";
    cells.forEach(c => io.observe(c));
  });
});

/* selection + Shift+Enter */
cells.forEach(c => {
  c.addEventListener("focusin", () => { cells.forEach(x => x.classList.toggle("sel", x === c)); });
  c.addEventListener("click", e => { if (e.target.closest("a,button,input,[role=button]")) return; c.focus({ preventScroll: true }); });
});
document.addEventListener("keydown", e => {
  if (e.target.matches("input,textarea")) return;
  const cur = document.activeElement && document.activeElement.closest(".cell.code");
  if (e.key === "Enter" && e.shiftKey && cur) {
    e.preventDefault(); run(cur);
    const nx = cells[cells.indexOf(cur) + 1]; if (nx) nx.focus();
  } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $("#runAll").click(); }
});

/* theme */
const root = document.documentElement;
const saved = localStorage.getItem("hima-theme");
if (saved) root.dataset.theme = saved; else if (matchMedia("(prefers-color-scheme: dark)").matches) root.dataset.theme = "dark";
$("#theme").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("hima-theme", root.dataset.theme);
});

/* toc highlight + date */
const links = $$(".toc a");
const tio = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-40% 0px -55% 0px" });
cells.forEach(c => tio.observe(c));
$("#today").textContent = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
})();
