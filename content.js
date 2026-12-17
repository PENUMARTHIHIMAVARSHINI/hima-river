// All portfolio content lives here. Edit freely: the 3D world reads from this file.
const GH = "https://github.com/PENUMARTHIHIMAVARSHINI/";

export const LINKS = {
  email: "mailto:himapenumarthi@gmail.com",
  linkedin: "https://www.linkedin.com/in/penumarthi-hima-varshini/",
  github: GH,
  resume: "https://penumarthihimavarshini.github.io/Penumarthi_Hima_Varshini_Resume.pdf",
};

export const PROJECTS = [
  { n: "Dementia Detection from Speech", tag: "Speech ML", repo: "Dementia-", d: "Detecting dementia from how people speak. It grew into my multimodal prototypical few-shot learning research, accepted as a poster at AAIC 2026 in London." },
  { n: "Multimodal Speech Research", tag: "Speech ML", repo: "Speech-Processing-Journal-Project", d: "Journal-track speech processing work that combines acoustic and linguistic signals in one model." },
  { n: "Auralize: Text to Tune", tag: "Generative audio", repo: "Auralize-Text-to-Tune", d: "Type a sentence and get music back. Built on audio from the Song Describer Dataset: it classifies genre first, then filters noise from the output." },
  { n: "Prompt-Injection Defense", tag: "LLM security", repo: "Provenance-gated-pi-defense", d: "HMAC-based provenance gating plus a lightweight statistical detector that protects LLM agents from prompt injection. Evaluated leave-one-benchmark-out, with calibration and a DeBERTa baseline." },
  { n: "Resume Screening with NLP", tag: "NLP", repo: "ResumeScreeningUsingNLP", d: "An NLP pipeline that reads résumés and sorts them by role, so screening starts from signal and not from a pile." },
  { n: "Dogri OCR", tag: "Vision · low-resource", d: "Deep-learning OCR for Dogri, a low-resource language. Peer reviewed and presented at an international conference." },
  { n: "Parametric Curve Recovery", tag: "Math · optimisation", repo: "Flam_AI_R-D_Assignment", d: "Recovered θ, M and X of a curve from 1,500 unordered points by spotting a hidden 2D rotation. It became a 3-parameter least-squares fit with mean L1 error around 1e-5." },
  { n: "Mindful Moments", tag: "Web", repo: "MINDFULMOMENTS", live: "https://midfulmoments.vercel.app", d: "A calm, illustrated web experience where image hotspots lead to each page." },
  { n: "Huffman Compression", tag: "Java · DSA", repo: "image-and-text-compression-using-huffman-algorithm", d: "Image and text compression with Huffman coding, built in Java." },
  { n: "Historical Script Recognition", tag: "In progress", d: "Deep learning models that read historical scripts, extending the low-resource OCR work." },
  { n: "AI Job Recommendation", tag: "In progress", d: "A platform that matches people to roles using embeddings of skills and job descriptions." },
  { n: "Casca · Nand2Tetris", tag: "Systems", repo: "Casca", d: "Built a computer from logic gates up to a working software stack." },
];

const a = (href, txt) => `<a href="${href}" target="_blank" rel="noopener">${txt}</a>`;
const links = `<p class="links">${a(LINKS.email, "Email")}${a(LINKS.linkedin, "LinkedIn")}${a(LINKS.github, "GitHub")}${a(LINKS.resume, "Résumé")}</p>`;

// t = position along the river (0..1), side = which bank the landmark sits on
export const STOPS = [
  { id: "ghat", name: "Home Ghat", icon: "🪔", t: 0.035, side: 1, kind: "ghat",
    html: `<p class="kicker">Where the river starts</p>
      <h3>Penumarthi Hima Varshini</h3>
      <p class="lead">AI &amp; Data Engineer. I build systems where data, models and people meet, and I like taking an idea from a research notebook all the way to something you can deploy.</p>
      <p class="muted">Float down the river: tap a glowing landmark, use the ribbon at the bottom, or press ← →.</p>${links}` },
  { id: "banyan", name: "The Banyan", icon: "🌳", t: 0.165, side: -1, kind: "banyan",
    html: `<p class="kicker">About me</p>
      <h3>Roots in AI, branches everywhere</h3>
      <p>Final-year <b>B.Tech in Artificial Intelligence</b> at Amrita Vishwa Vidyapeetham, Bengaluru. My work spans <b>speech &amp; audio ML, NLP, computer vision and data engineering</b>.</p>
      <dl class="facts"><dt>Based in</dt><dd>Bengaluru, India</dd>
      <dt>Working on</dt><dd>Speech-based health signals, historical script recognition, GenAI</dd>
      <dt>Learning</dt><dd>LLM workflows, pipeline orchestration, MLOps</dd>
      <dt>Open to</dt><dd>AI Engineer and Data Engineer roles, research collaborations</dd></dl>` },
  { id: "mill", name: "Data Mill", icon: "⚙️", t: 0.295, side: 1, kind: "mill",
    html: `<p class="kicker">Experience</p>
      <h3>Where raw data becomes something useful</h3>
      <div class="xp"><b>Data Engineering Intern</b><span>Fidelity Investments · Jun – Aug 2026</span>
      <p>Worked on data pipelines at enterprise scale, the kind of plumbing a water wheel stands for: steady, reliable, always turning.</p></div>
      <div class="xp"><b>Vice President</b><span>NSDC AVV-B · Jul 2025 – Aug 2026</span>
      <p>Led the student chapter: ran events, built the team, kept things moving.</p></div>` },
  { id: "tower", name: "Listening Tower", icon: "📡", t: 0.425, side: -1, kind: "tower",
    html: `<p class="kicker">Research</p>
      <h3>I listen to signals for a living</h3>
      <div class="paper"><b>Multimodal Prototypical Few-shot Learning for Dementia Detection From Speech Signal</b>
      <span class="chips"><i>AAIC 2026 · London</i><i>Poster</i><i>Alzheimer's &amp; Dementia (Q1)</i></span></div>
      <div class="paper"><b>Exploring OCR for the Low-Resource Dogri Language: A Deep Learning Approach</b>
      <span class="chips"><i>International conference</i><i>Peer reviewed</i></span></div>` },
  { id: "market", name: "Lantern Market", icon: "🏮", t: 0.565, side: 1, kind: "market",
    html: `<p class="kicker">Projects</p>
      <h3>Every lantern is something I built</h3>
      <p class="muted">Tap a lantern floating over the water, or pick one here.</p>
      <div class="plist" id="plist"></div><div class="pdetail" id="pdetail"></div>` },
  { id: "workshop", name: "The Workshop", icon: "🛠️", t: 0.70, side: -1, kind: "workshop",
    html: `<p class="kicker">Toolkit</p>
      <h3>What's on the workbench</h3>
      <div class="tools"><b>Languages</b><p>Python · Java · C++ · JavaScript · TypeScript</p>
      <b>ML / AI</b><p>PyTorch · TensorFlow · scikit-learn · Hugging Face · OpenCV · Jupyter</p>
      <b>Data</b><p>pandas · NumPy · Apache Spark · Kafka</p>
      <b>Cloud / Web</b><p>AWS · Docker · FastAPI · React · Next.js · Node.js · Git</p></div>` },
  { id: "lighthouse", name: "Lighthouse", icon: "🗼", t: 0.835, side: 1, kind: "lighthouse",
    html: `<p class="kicker">Awards &amp; leadership</p>
      <h3>Lights along the way</h3>
      <ul class="awards"><li><b>First Rank</b>, Academic Excellence 2024–25, Amrita Vishwa Vidyapeetham</li>
      <li><b>Overall Champions</b>, Inter-Department 2025–26, as Vice Captain of the AI department</li>
      <li><b>Vice President</b>, NSDC AVV-B</li></ul>
      <p class="kicker" style="margin-top:14px">Certified</p>
      <p>Cisco AI Technical Practitioner · IBM Generative AI in Action · Google Cloud Cybersecurity · Cisco Introduction to Data Science</p>` },
  { id: "post", name: "Post Office", icon: "✉️", t: 0.965, side: -1, kind: "post",
    html: `<p class="kicker">End of the river</p>
      <h3>Send me a paper boat</h3>
      <p>Open to AI Engineer and Data Engineer roles and research collaborations. I usually reply within two days.</p>
      <p class="cta"><a class="btn" href="${LINKS.email}">✉ himapenumarthi@gmail.com</a></p>${links}
      <button class="btn ghost" id="wishBtn">🏮 Release a lantern</button><p class="muted" id="wishMsg"></p>` },
];
