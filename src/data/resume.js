import { profile } from './profile.js'

export const resumeFilename = 'Harsimar-Singh-Resume.pdf'
export const resumeUrl = (import.meta.env?.BASE_URL ?? '/') + 'assets/resume/' + resumeFilename

const resumeText = [
  `EDUCATION
Vellore Institute of Technology, Vellore · 2024–Present
B.Tech in Computer Science Engineering (Core) · CGPA: 8.05/10

Stella Maris Inter College, Lucknow · 2024
Class XII (ISC) · 89%`,
  `TECHNICAL SKILLS
Languages: Java, Python, C++, C, JavaScript, SQL
Frontend: React.js, HTML, CSS, Tailwind CSS
Backend: Node.js, Express.js, RESTful API Design
Databases: PostgreSQL, MongoDB
DevOps & Tools: Docker, Git, GitHub, Postman, VS Code
Core: DSA, DBMS, Operating Systems, Computer Networks, OOP`,
  `PROJECTS
DeployX – Self-Service Application Deployment Platform
React.js · Node.js · Express.js · Docker
• Engineered a Vercel-inspired platform to automate application builds and deployments from GitHub repositories.
• Designed a modular architecture for repository ingestion, build processing, deployment orchestration and application serving.
• Used Docker to isolate frontend and backend deployments.
• Integrated deployment status, build logs and application health checks for observability and troubleshooting.

Vaani AI – Multilingual Conversational AI & Telephony Platform
Python · FastAPI · React · Groq · Whisper · Azure Speech · Exotel · Docker
• Integrated Whisper STT, Groq LLM and Azure Neural TTS for real-time English, Hindi and Hinglish conversations.
• Added retrieval-augmented web search, geospatial discovery, contextual memory and PIN-based authentication.
• Built event-driven Exotel telephony with bidirectional WebSockets, asynchronous processing, interruption handling and fault recovery.
• Containerized the platform with Docker Compose and validated it with 130+ automated backend, frontend and end-to-end tests.`,
  `LEADERSHIP & EXPERIENCE
Institution’s Innovation Council (IIC), VIT · 2024–Present
Design & Social Media Member
• Designed promotional materials for entrepreneurship initiatives and collaborated with student teams on outreach.

Center of Social Entrepreneurship and Development (CSED), VIT · 2024–2025
Events & Tech Domain Member
• Coordinated entrepreneurship events during Gravitas and assisted with website updates, participant engagement and event logistics.`,
  `ACHIEVEMENTS
• Solved 150+ Data Structures & Algorithms problems on LeetCode.
• Participated in multiple hackathons focused on software development.`,
].join('\n\n')

export function resumeExhibit() {
  return {
    id: 'world-clock:resume',
    section: 'about',
    title: 'Résumé · ' + profile.name,
    text: resumeText,
    links: [
      { label: 'Email', url: profile.contact.email && `mailto:${profile.contact.email}` },
      { label: 'LinkedIn', url: profile.contact.linkedin },
    ].filter((link) => link.url),
  }
}
