// All portfolio content lives here. Edit freely: the 3D world reads from this file.
const GH = "https://github.com/PENUMARTHIHIMAVARSHINI/";

export const LINKS = {
  email: "mailto:himapenumarthi@gmail.com",
  linkedin: "https://www.linkedin.com/in/penumarthi-hima-varshini/",
  github: GH,
  resume: "https://penumarthihimavarshini.github.io/Penumarthi_Hima_Varshini_Resume.pdf",
};

export const CATS = ["All", "Speech & Audio", "NLP & LLMs", "Vision & OCR", "Data & Systems", "Web & Apps"];

export const PROJECTS = [
  { n: "Job Recommendation & Skill-Gap Analysis", cat: "Data & Systems", date: "May 2026",
    stack: ["FastAPI", "Kafka", "Apache Spark", "PostgreSQL", "Redis", "Elasticsearch"],
    d: "An AI platform that reads your résumé and recommends jobs, internships and a personalised learning path to close your skill gaps, using real-time job data. Under the hood, scalable streaming pipelines (Kafka into Spark) feed semantic job matching in Elasticsearch." },
  { n: "Dementia Detection from Speech", cat: "Speech & Audio", date: "2026", repo: "Dementia-",
    stack: ["PyTorch", "Few-shot learning", "Speech features"],
    d: "Can the way someone speaks reveal early signs of dementia? Multimodal prototypical few-shot learning on speech signals, built for a field where labelled data is scarce. Accepted as a poster at AAIC 2026 in London." },
  { n: "Dogri OCR", cat: "Vision & OCR", date: "Dec 2025",
    stack: ["CRNN", "Attention", "Dataset creation"],
    d: "Built the first OCR dataset for Dogri, a low-resource Indian language, and trained attention-based CRNN models for text recognition. Lowering the character error rate helps preserve the language digitally." },
  { n: "EchoVision", cat: "Vision & OCR", date: "2025",
    stack: ["Object detection", "Text-to-speech", "Real-time"],
    d: "Real-time object detection with voice assistance for visually impaired people: the camera sees, the app speaks. Published at ISACC 2025 (IEEE Xplore)." },
  { n: "SAM: Student Academic & Admin Manager", cat: "Web & Apps", date: "Mar 2026", repo: "SAM-Student-Automation-Manager",
    stack: ["Flutter", "Firebase Auth", "Cloud Firestore", "Jira · Scrum"],
    d: "A central student-services app that automates request approvals, evaluations, document management and notifications, and takes load off class representatives. Built in an Agile Scrum team." },
  { n: "Prompt-Injection Defense", cat: "NLP & LLMs", date: "2026", repo: "Provenance-gated-pi-defense",
    stack: ["HMAC", "Statistical detector", "DeBERTa baseline"],
    d: "Protects LLM agents from prompt injection: cryptographic provenance gating separates trusted instructions from untrusted data, and a lightweight detector screens the rest. Evaluated leave-one-benchmark-out with calibration." },
  { n: "Question Complexity with Code Transformers", cat: "NLP & LLMs", date: "2025",
    stack: ["Transformers", "Code representations"],
    d: "Predicting how hard a programming question is from transformer-based code representations. Published at NMITCON 2025 (IEEE Xplore)." },
  { n: "Auralize: Text to Tune", cat: "Speech & Audio", date: "2025", repo: "Auralize-Text-to-Tune",
    stack: ["Python", "Audio ML", "Song Describer Dataset"],
    d: "Type a sentence and get music back. It classifies genre first, then filters noise from the generated audio." },
  { n: "Multimodal Speech Research", cat: "Speech & Audio", date: "2025", repo: "Speech-Processing-Journal-Project",
    stack: ["Speech processing", "Multimodal fusion"],
    d: "Journal-track speech processing work that combines acoustic and linguistic signals in one model." },
  { n: "Urban Pathfinding", cat: "Data & Systems", date: "2025",
    stack: ["Graph algorithms", "Dynamic routing"],
    d: "Graph-based frameworks for route-finding in cities whose traffic and roads keep changing. Published at ICIACS 2025 (Springer)." },
  { n: "Resume Screening with NLP", cat: "NLP & LLMs", date: "2024", repo: "ResumeScreeningUsingNLP",
    stack: ["Python", "NLP", "scikit-learn"],
    d: "An NLP pipeline that reads résumés and sorts them by role, so screening starts from signal and not from a pile." },
  { n: "Parametric Curve Recovery", cat: "Data & Systems", date: "2026", repo: "Flam_AI_R-D_Assignment",
    stack: ["NumPy", "SciPy", "Differential evolution"],
    d: "Recovered θ, M and X of a curve from 1,500 unordered points by spotting a hidden 2D rotation. That turned it into a 3-parameter least-squares fit, with mean L1 error around 1e-5." },
  { n: "Historical Script Recognition", cat: "Vision & OCR", date: "In progress",
    stack: ["Deep learning", "OCR"],
    d: "Models that read historical scripts, taking the low-resource OCR work further back in time." },
  { n: "Mindful Moments", cat: "Web & Apps", date: "2024", repo: "MINDFULMOMENTS", live: "https://midfulmoments.vercel.app",
    stack: ["HTML", "CSS", "JavaScript"],
    d: "A calm, illustrated web experience where image hotspots lead to each page. Live on Vercel." },
  { n: "Huffman Compression", cat: "Data & Systems", date: "2024", repo: "image-and-text-compression-using-huffman-algorithm",
    stack: ["Java", "Data structures"],
    d: "Image and text compression with Huffman coding: priority queues, trees and bit-packing, done by hand." },
];

const a = (href, txt) => `<a href="${href}" target="_blank" rel="noopener">${txt}</a>`;
const links = `<p class="links">${a(LINKS.email, "✉ Email")}${a(LINKS.linkedin, "in LinkedIn")}${a(LINKS.github, "⌥ GitHub")}${a(LINKS.resume, "⬇ Résumé")}</p>`;
const chips = arr => `<span class="chips">${arr.map(x => `<i>${x}</i>`).join("")}</span>`;

// t = position along the river (0..1), side = which bank the landmark sits on
export const STOPS = [
  { id: "ghat", name: "Home Ghat", icon: "🪔", t: 0.03, side: 1, kind: "ghat",
    html: `<p class="kicker">Where the river starts</p>
      <h3>Penumarthi Hima Varshini</h3>
      <p class="lead">AI &amp; Data Engineer from Bengaluru. I build systems where data, models and people meet, and I like taking an idea from a research notebook all the way to something you can deploy.</p>
      <div class="stats"><div><b>7</b><span>published papers</span></div><div><b>1st</b><span>rank, academics 2024–25</span></div><div><b>15+</b><span>projects</span></div><div><b>1</b><span>Fidelity internship</span></div></div>
      <p>I'm drawn to problems where AI meets real lives: hearing early signs of dementia in someone's voice, teaching machines to read a language with almost no data, helping visually impaired people "see" through sound, or automating the slow, manual plumbing that keeps companies running.</p>
      <p class="muted">Float down the river: tap a glowing landmark, use the ribbon at the bottom, or steer with W A S D. Ten lotuses are hidden near the banks.</p>${links}` },

  { id: "banyan", name: "The Banyan", icon: "🌳", t: 0.145, side: -1, kind: "banyan",
    html: `<p class="kicker">About me</p>
      <h3>Roots in AI, branches everywhere</h3>
      <p>I'm a final-year <b>B.Tech student in Computer Science &amp; Engineering (Artificial Intelligence)</b> at Amrita Vishwa Vidyapeetham, Bengaluru. I'm self-driven and detail-oriented, with a strong base in machine learning, predictive modelling and data analysis, and I enjoy integrating complex systems into things people can actually use.</p>
      <ul class="now">
        <li><span>🎓</span>Final year of B.Tech CSE (AI) at Amrita, Bengaluru</li>
        <li><span>🔬</span>Researching speech-based health signals and historical script recognition</li>
        <li><span>🌱</span>Learning LLM workflows, pipeline orchestration and MLOps</li>
        <li><span>🤝</span>Open to AI Engineer and Data Engineer roles and research collaborations</li>
        <li><span>⚡</span>Fun fact: my résumé lists sports, drama <i>and</i> yoga clubs. Balance matters.</li>
      </ul>
      <div class="cards">
        <div><b>Speech &amp; Health AI</b><p>Using the voice as a biomarker: few-shot, multimodal models that work when medical data is scarce.</p></div>
        <div><b>Low-resource Languages</b><p>Building datasets and OCR models for Indian languages the big models leave behind, like Dogri.</p></div>
        <div><b>Data Engineering</b><p>Pipelines that move, validate and serve data reliably: Kafka, Spark, PostgreSQL, AWS Glue.</p></div>
        <div><b>Safe &amp; Accessible AI</b><p>Defending LLM agents from prompt injection, and building assistive tech for visually impaired people.</p></div>
      </div>
      <p class="kicker" style="margin-top:16px">Education</p>
      <div class="tl">
        <div><span>2023 – now</span><b>B.Tech CSE (Artificial Intelligence)</b><p>Amrita Vishwa Vidyapeetham, Bengaluru · First Rank, Academic Excellence 2024–25</p></div>
        <div><span>2021 – 2023</span><b>Higher Secondary (CBSE)</b><p>Subha Niketan School, Kakinada · 87.6%</p></div>
        <div><span>2021</span><b>Secondary (CBSE)</b><p>Subha Niketan School, Kakinada · 94.8%</p></div>
      </div>` },

  { id: "mill", name: "Data Mill", icon: "⚙️", t: 0.26, side: 1, kind: "mill",
    html: `<p class="kicker">Experience</p>
      <h3>Where raw data becomes something useful</h3>
      <div class="xp"><b>Data Engineer Intern</b><span>Fidelity Investments, Bengaluru · Jun – Aug 2026</span>
        <p>Built <b>OCI AutoLoader</b>, a Python utility that automates test-data setup for OCI deliveries. A process that used to take <b>2–3 days by hand</b> became an automated workflow.</p>
        <ul><li>SFTP file retrieval with configurable validation rules</li><li>PostgreSQL clean-up, plus AWS S3 and Glue integration</li><li>Workflow monitoring with automated Excel and email reports, so teams knew when a delivery was ready</li></ul>
        ${chips(["Python", "SFTP", "PostgreSQL", "AWS S3", "AWS Glue", "Automation"])}</div>
      <p class="kicker" style="margin-top:16px">Positions of responsibility</p>
      <div class="xp"><b>Vice President</b><span>NSDC Club, Amrita Bengaluru · Jul 2025 – 2026</span><p>Helped lead the student chapter: planned events, grew the team and connected students with skill-development opportunities.</p></div>
      <div class="xp"><b>Member, Placement Preparation Committee</b><span>Amrita Bengaluru</span><p>Ran mock interviews and résumé reviews to help classmates get placement-ready.</p></div>
      <div class="xp"><b>Vice Captain, AI Department</b><span>Inter-Department Championship 2025–26</span><p>Helped lead the department team to <b>Overall Champions</b>.</p></div>` },

  { id: "tower", name: "Listening Tower", icon: "📡", t: 0.375, side: -1, kind: "tower",
    html: `<p class="kicker">Research &amp; publications</p>
      <h3>I listen to signals for a living</h3>
      <p class="muted">7 peer-reviewed papers (IEEE Xplore, Springer, Elsevier), plus a poster at AAIC 2026. Verified on Google Scholar, IEEE Xplore, Scopus and SpringerLink.</p>
      <div class="paper"><b>Exploring OCR for the Low-Resource Dogri Language: A Deep Learning Approach Enabled by Comprehensive Dataset Creation and Systematic Evaluation</b><p>The first OCR dataset for Dogri, with attention-based CRNNs.</p>${chips(["Procedia Computer Science · Elsevier", "2026", "Open access"])}</div>
      <div class="paper"><b>Enhancing Network Security: ARP Spoofing Detection and Mitigation Using Ettercap and SSH-Based Defenses</b>${chips(["Lecture Notes in Networks and Systems · Springer", "2026"])}</div>
      <div class="paper"><b>Optimized Pathfinding for Urban Navigation in Dynamic Cityscapes with Graph-Based Frameworks</b>${chips(["Innovations and Advances in Cognitive Systems · Springer", "2026"])}</div>
      <div class="paper"><b>EchoVision: Real-Time Object Detection and Voice Assistance for the Visually Impaired</b><p>First author.</p>${chips(["ISACC 2025", "IEEE Xplore"])}</div>
      <div class="paper"><b>Understanding Question Complexity with Transformer-Based Code Representations</b><p>First author. Compares T5, BERT, CodeBERT and more for grading programming exercises.</p>${chips(["NMITCON 2025", "IEEE Xplore"])}</div>
      <div class="paper"><b>Auralize: Text to Tune</b>${chips(["ESCI 2025", "IEEE Xplore"])}</div>
      <div class="paper"><b>Hybrid Statistical and Deep Feature-Based Detection of Steganography in DCT and LSB Domains</b>${chips(["ICERECT 2025", "IEEE Xplore"])}</div>
      <p class="kicker" style="margin-top:14px">Poster</p>
      <div class="paper"><b>Multimodal Prototypical Few-shot Learning for Dementia Detection From Speech Signal</b>${chips(["AAIC 2026 · London", "Alzheimer's &amp; Dementia (Q1)"])}</div>` },

  { id: "market", name: "Lantern Market", icon: "🏮", t: 0.49, side: 1, kind: "market",
    html: `<p class="kicker">Projects</p>
      <h3>Every lantern is something I built</h3>
      <p class="muted">Tap a lantern floating over the water, or filter and pick one here.</p>
      <div class="cats" id="cats"></div><div class="plist" id="plist"></div><div class="pdetail" id="pdetail"></div>` },

  { id: "workshop", name: "The Workshop", icon: "🛠️", t: 0.605, side: -1, kind: "workshop",
    html: `<p class="kicker">Toolkit</p>
      <h3>What's on the workbench</h3>
      <div class="tools">
        <b>Languages</b>${chips(["Python", "Java", "SQL", "JavaScript", "TypeScript", "C++", "HTML", "CSS"])}
        <b>Machine learning &amp; AI</b>${chips(["PyTorch", "TensorFlow", "scikit-learn", "Hugging Face", "OpenCV", "CRNNs", "Transformers", "Few-shot learning"])}
        <b>Data engineering</b>${chips(["Apache Spark", "Kafka", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch", "pandas", "NumPy"])}
        <b>Cloud &amp; backend</b>${chips(["AWS S3", "AWS Glue", "Docker", "FastAPI", "Firebase", "Node.js"])}
        <b>Apps &amp; web</b>${chips(["Flutter", "React", "Next.js", "three.js"])}
        <b>Security &amp; networks</b>${chips(["Kali Linux", "Metasploit", "Wireshark", "Cisco Packet Tracer"])}
        <b>Everything else</b>${chips(["MATLAB", "Git", "LaTeX", "Jupyter", "Jira · Scrum"])}
        <b>Soft skills</b>${chips(["Leadership", "Team management", "Communication", "Adaptability", "Organisation"])}
      </div>` },

  { id: "lighthouse", name: "Lighthouse", icon: "🗼", t: 0.72, side: 1, kind: "lighthouse",
    html: `<p class="kicker">Awards &amp; certifications</p>
      <h3>Lights along the way</h3>
      <ul class="awards">
        <li><b>First Rank</b>, Academic Excellence 2024–25, Amrita Vishwa Vidyapeetham</li>
        <li><b>Overall Champions</b>, Inter-Department 2025–26, as Vice Captain of the AI department</li>
        <li><b>Poster accepted at AAIC 2026</b>, London: the Alzheimer's Association International Conference</li>
        <li><b>7 published papers</b> across IEEE, Springer and Elsevier venues (2025–26)</li>
      </ul>
      <p class="kicker" style="margin-top:16px">Certifications</p>
      <div class="certs">
        <div><b>Google Cloud Cybersecurity</b><span>Google</span></div>
        <div><b>AWS Cloud Foundations</b><span>AWS Academy</span></div>
        <div><b>AI Technical Practitioner</b><span>Cisco Networking Academy</span></div>
        <div><b>Generative AI in Action</b><span>IBM SkillsBuild</span></div>
        <div><b>Introduction to Data Science</b><span>Cisco</span></div>
        <div><b>Machine Learning with MATLAB</b><span>MathWorks</span></div>
        <div><b>Deep Learning Onramp</b><span>MathWorks</span></div>
        <div><b>Computer Vision Onramp</b><span>MathWorks</span></div>
        <div><b>Image Processing Onramp</b><span>MathWorks</span></div>
      </div>` },

  { id: "stage", name: "Village Stage", icon: "🎭", t: 0.84, side: -1, kind: "stage",
    html: `<p class="kicker">Beyond code</p>
      <h3>Hackathons, communities and a bit of drama</h3>
      <div class="xp"><b>Live-in-Labs® Program</b><span>Amrita</span><p>Worked on community-driven, multidisciplinary projects with people in the field: research that starts from real needs.</p></div>
      <div class="xp"><b>Hackathons &amp; bootcamps</b><span>2025 – 2026</span><p>Adobe India Hackathon · Flipkart Runway Season 5 · Bootcamp on Generative AI &amp; LLMs (April 2026). I keep a public log of the events I attend in my <a href="https://github.com/PENUMARTHIHIMAVARSHINI/Events" target="_blank" rel="noopener">Events repo</a>.</p></div>
      <div class="xp"><b>Executive member of three clubs</b><span>Amrita Bengaluru</span><p><b>Chethana</b> (sports), <b>Abhinaya</b> (drama) and <b>Samatva</b> (yoga). The stage, the field and the mat keep me sharp away from the screen.</p></div>
      <div class="xp"><b>Peer mentoring</b><span>Placement Preparation Committee</span><p>Mock interviews and résumé reviews for juniors and classmates.</p></div>` },

  { id: "post", name: "Post Office", icon: "✉️", t: 0.97, side: 1, kind: "post",
    html: `<p class="kicker">End of the river</p>
      <h3>Send me a paper boat</h3>
      <p>I'm open to <b>AI Engineer</b> and <b>Data Engineer</b> roles, research collaborations, and interesting problems in speech, NLP or data systems. I usually reply within two days.</p>
      <p class="cta"><a class="btn" href="${LINKS.email}">✉ himapenumarthi@gmail.com</a></p>${links}
      <p class="muted" style="margin-top:12px">📍 Bengaluru, India</p>
      <button class="btn ghost" id="wishBtn">🏮 Release a lantern</button><p class="muted" id="wishMsg"></p>` },
];

export const FACTS = [
  "First Rank in Academic Excellence 2024–25 at Amrita.",
  "Her dementia-from-speech research was accepted at AAIC 2026 in London.",
  "She built the first-ever OCR dataset for the Dogri language.",
  "At Fidelity she turned a 2–3 day manual process into an automated workflow.",
  "EchoVision helps visually impaired people 'see' through voice. It's published on IEEE Xplore.",
  "Vice Captain of the AI team that won Overall Champions 2025–26.",
  "She defends LLM agents from prompt injection with cryptographic signatures.",
  "She's an executive in the sports, drama AND yoga clubs.",
  "She has 7 published papers across IEEE, Springer and Elsevier.",
  "This whole valley is generated in your browser. There are zero 3D model files.",
];
