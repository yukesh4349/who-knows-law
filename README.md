# ⚖️ Who Knows Law — Futuristic AI Legal Platform

> A next-generation, AI-powered civic legal platform that democratizes access to justice. Citizens can report violations, ask legal questions, and connect with verified lawyers — all powered by Google Gemini AI.

![Platform](https://img.shields.io/badge/platform-web-blue?style=flat-square)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [AI Integration](#-ai-integration)
- [User Roles](#-user-roles)
- [Demo Credentials](#-demo-credentials)
- [n8n Webhook Integration](#-n8n-webhook-integration)
- [Deployment](#-deployment)
- [Contributing](#-contributing)

---

## 🌐 Overview

**Who Knows Law** is a futuristic civic legal intelligence platform designed to bridge the gap between citizens and legal professionals. It provides:

- **Instant AI Legal Guidance** — Citizens can get simplified answers to legal questions in plain language
- **Incident Reporting** — Secure, evidence-backed violation reports with image/audio capture and GPS tagging
- **Lawyer Escalation** — Serious cases get escalated to pre-verified legal professionals
- **SOS Emergency Signal** — Priority broadcast system for life-threatening situations
- **Strategy Bot** — Lawyers can simulate courtroom scenarios with AI tactical analysis
- **Legal Knowledge Hub** — Learn about your rights across multiple domains

---

## ✨ Features

### Public Portal
| Feature | Description |
|---|---|
| 🤖 Legal AI Chat | Ask any legal question and get instant, plain-language responses |
| 📋 Report Violations | Submit incidents with title, location, evidence, and severity |
| 📸 Live Evidence Capture | Camera photo capture or audio recording directly in the browser |
| 📍 GPS Location | Auto-fill precise location coordinates with one click |
| 🚨 SOS Emergency Mode | High-priority signal sent directly to lawyer dashboard |
| 📊 Activity Dashboard | Track status of all submitted reports in real time |
| 📚 Legal Knowledge Base | Learn about Consumer Rights, Privacy Law, Tenant Protection, and more |

### Lawyer Portal
| Feature | Description |
|---|---|
| 📂 Case Dashboard | View all unassigned serious violation reports, sorted by urgency |
| 🗂️ My Active Cases | Manage assigned cases with status workflow updates |
| 💬 Query Responses | Respond to public AI-generated legal queries with professional guidance |
| 🧠 Strategy Bot | AI-powered trial simulation — input case details, get court readiness score |
| 📤 Case Data Upload | Upload resolved case files to improve the AI knowledge system |
| 📈 Analytics Panel | Real-time breakdown of case status, emergency counts, and query resolution |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| Build Tool | [Vite 6](https://vitejs.dev/) |
| Styling | [Tailwind CSS](https://tailwindcss.com/) (via CDN) with custom glassmorphism utilities |
| Animations | [Framer Motion](https://www.framer-motion.com/) |
| Icons | [Lucide React](https://lucide.dev/) |
| AI | [Google Gemini AI](https://ai.google.dev/) via `@google/generative-ai` SDK |
| Automation | [n8n](https://n8n.io/) — Webhook-based email notifications |
| Storage | Browser `localStorage` (no backend required for core features) |

---

## 📁 Project Structure

```
who-knows-law/
├── index.html              # App entry point + Tailwind CDN + global CSS
├── index.tsx               # React DOM root
├── App.tsx                 # Root component: routing, state management, n8n integration
├── types.ts                # Shared TypeScript types & enums
├── geminiService.ts        # Gemini AI service: legal Q&A, strategy, learning content
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript configuration
├── .env.local              # Local environment variables (NOT committed to git)
├── .gitignore              # Git ignore rules
│
├── components/
│   └── Layout.tsx          # Persistent nav, footer shell; wraps all pages
│
└── pages/
    ├── Landing.tsx         # Hero landing page with feature highlights
    ├── Login.tsx           # Auth page (public register + lawyer login)
    ├── PublicDashboard.tsx # Citizen portal: reports, AI queries, learning hub
    └── LawyerDashboard.tsx # Professional portal: cases, strategy, analytics
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ and **npm** v9+
- A **Gemini API key** (get it free at [ai.google.dev](https://ai.google.dev))
- (Optional) An **n8n** instance for email notifications

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/who-knows-law.git
cd who-knows-law

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.local.example .env.local
# Then edit .env.local with your keys (see below)

# 4. Start the development server
npm run dev
```

The app will be available at **http://localhost:3000**

### Build for Production

```bash
npm run build
# Output goes to /dist
```

---

## 🔑 Environment Variables

Create a `.env.local` file in the project root. **This file is git-ignored and must never be committed.**

```env
# ── Gemini AI ─────────────────────────────────────────────────────────────────
# Required: Your primary Gemini API key
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# Optional: A second API key for load balancing (free tier optimization)
VITE_GEMINI_API_KEY_1=your_first_gemini_api_key
VITE_GEMINI_API_KEY_2=your_second_gemini_api_key

# ── n8n Webhook (Optional) ─────────────────────────────────────────────────────
# Used to send email notifications when a lawyer accepts a case
VITE_N8N_WEBHOOK_URL=https://your-n8n-instance.com/webhook/YOUR_WEBHOOK_ID
```

> **Note:** Get a free Gemini API key at [https://ai.google.dev](https://ai.google.dev). The app will still work without `VITE_N8N_WEBHOOK_URL` — case assignment just won't trigger email notifications.

---

## 🤖 AI Integration

The platform uses the **Google Gemini AI** SDK with three specialized functions:

| Function | Model | Used For |
|---|---|---|
| `askLegalDoubt(question, 'public')` | `gemini-2.0-flash` | Instant, simplified legal Q&A for citizens |
| `askLegalDoubt(question, 'lawyer')` | `gemini-1.5-pro` | Detailed legal analysis for professionals |
| `getCourtroomStrategy(caseDetails)` | `gemini-1.5-pro` | Full trial strategy simulation with Court Readiness Score |
| `getLearningContent(topic)` | `gemini-2.0-flash` | Plain-language legal education articles |

All AI functions are strictly restricted to law-related topics via system instructions. Off-topic questions are politely declined.

---

## 👤 User Roles

### Public User (Citizens)
- Access automatically granted — no login required for public features
- Can register/sign in for a persistent account
- Submits reports, asks legal questions, and learns about rights

### Lawyer (Professional)
- Separate login portal at `#/lawyer-login`
- Reviews all submitted violation reports
- Can accept cases, update case status, respond to queries
- Access to the AI Strategy Bot and analytics dashboard

---

## 🔐 Demo Credentials

> For testing purposes only. Change these in a production deployment.

**Lawyer Portal:**
| Field | Value |
|---|---|
| Email | `lawyer@wkl.com` |
| Password | `admin123` |

**Public User:** Register a new account on the public login page.

---

## 🔗 n8n Webhook Integration

When a lawyer clicks **"Accept Case & Fight"**, the platform:
1. Assigns the lawyer to the report in local state
2. Sends a `POST` request to your `VITE_N8N_WEBHOOK_URL` with this payload:

```json
{
  "userEmail": "reporter@example.com",
  "userName": "John Doe",
  "caseTitle": "Property Rights Violation",
  "caseDescription": "Full incident description...",
  "lawyerName": "Adv. Sarah Connor",
  "lawyerId": "l1",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

Configure your n8n workflow to listen for this webhook and send the reporter a notification email using the data above.

---

## ☁️ Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel --prod
```

Add all `VITE_*` environment variables in the Vercel dashboard under **Settings → Environment Variables**.

### Netlify

```bash
npm run build
# Drag and drop the /dist folder to Netlify
# Or connect the GitHub repo and set build command: npm run build
```

Add environment variables in **Site Settings → Environment Variables**.

### GitHub Pages

```bash
npm run build
# Deploy the /dist folder using gh-pages or the GitHub Actions workflow
```

> ⚠️ For GitHub Pages, set `base` in `vite.config.ts` to your repo name:
> ```ts
> export default defineConfig({ base: '/your-repo-name/', ... })
> ```

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'feat: add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📜 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <p>Built with ❤️ to democratize access to justice.</p>
  <p><strong>Who Knows Law</strong> — Futuristic Legal Intelligence</p>
</div>
