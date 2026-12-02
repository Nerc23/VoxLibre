# 🌿 Voxlibre

**Voxlibre** is a mental-wellness application that provides a private, supportive space for reflection, emotional analysis, journaling, and AI-assisted conversation. It combines several self-guided tools with information about professional support resources.

> ⚠️ Voxlibre is a supportive wellness tool, not a replacement for professional diagnosis or emergency care.

## ✨ What It Does

Voxlibre helps users:

- 💭 Explore and understand emotional responses
- 📓 Record thoughts and experiences in a personal journal
- 🗣️ Analyze written or spoken reflections
- 🤖 Chat with an AI mental-health companion
- 📊 Track mood and personal wellness patterns
- 🆘 Find information about professional support options

## 🌟 Key Features

- **🤖 AI Therapy Chat** — Conversational support for reflection and emotional guidance
- **📔 Journal** — Create, organize, and review personal journal entries
- **🎙️ Vocal Vent** — Record or submit spoken reflections for AI analysis
- **🔍 FOG Analyzer** — Examine potentially confusing or manipulative language patterns
- **📊 Dashboard** — Review wellness activity, progress, and recent entries
- **😊 Mood Tracking** — Monitor emotional changes over time
- **🩺 Professional Support** — Discover relevant professional resources and support contacts
- **📚 Case Studies and Documentation** — Learn how the available tools work
- **🔐 Account Management** — Sign up, log in, reset passwords, and manage profiles
- **🛡️ Privacy and Terms** — Built-in policy and user-information pages

## 🛠️ Technology Stack

- ⚛️ React
- 🔷 TypeScript
- ⚡ Vite
- 🎨 Tailwind CSS
- 🧩 shadcn/ui
- 🧭 React Router
- 🔄 TanStack Query
- 🗄️ Supabase Authentication and Database
- ☁️ Supabase Edge Functions
- 🧪 Vitest and Testing Library

## 🗺️ Pages and What They Do

| Route | Page | Purpose |
|---|---|---|
| `/` | 🏠 **Index / Landing** | Introduces voxlibreoxlibre and directs visitors toward the main tools and account actions. |
| `/login` | 🔑 **Login** | Allows existing users to sign in to their account securely. |
| `/signup` | 📝 **Signup** | Creates a new Mindful Echo account and begins the onboarding process. |
| `/forgot-password` | 📧 **Forgot Password** | Lets a user request a password-reset email. |
| `/reset-password` | 🔄 **Reset Password** | Provides the form for choosing a new password after reset verification. |
| `/dashboard` | 📊 **Dashboard** | Shows the user's wellness overview, recent activity, progress, and shortcuts to core features. |
| `/chat` | 💬 **AI Chat** | Opens a private conversation with an AI wellness companion for reflection and supportive guidance. |
| `/journal` | 📓 **Journal** | Lets users write, save, organize, and review personal journal entries. |
| `/vocal-vent` | 🎙️ **Vocal Vent** | Accepts spoken or written venting content and sends it for AI-assisted emotional analysis. |
| `/analyzer` | 🔍 **FOG Analyzer** | Helps identify unclear, vague, or potentially manipulative language in supplied text. |
| `/profile` | 👤 **Profile** | Displays and manages account details and personal profile preferences. |
| `/support` | 🩺 **Professional Support** | Presents professional support resources and guidance for finding appropriate help. |
| `/documentation` | 📖 **Documentation** | Explains application concepts, features, and how to use them responsibly. |
| `/case-studies` | 📚 **Case Studies** | Demonstrates realistic example scenarios and potential ways the tools may be used. |
| `/faq` | ❓ **FAQ** | Answers common questions about Mindful Echo, privacy, and available features. |
| `/terms` | 📄 **Terms** | Describes the terms and conditions governing use of the application. |
| `/privacy` | 🛡️ **Privacy** | Explains how application data is handled and what privacy choices are available. |
| `*` | 🚧 **Not Found** | Displays a friendly 404 page when a route does not exist. |

## 🚀 Getting Started

### ✅ Prerequisites

- Node.js
- npm or Bun
- A Supabase project

### 📥 Installation

```bash
git clone https://github.com/Nerc23/mindful-echo.git
cd mindful-echo
npm install
```

Create or verify `.env` with the required Vite and Supabase values:

```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### ▶️ Run Locally

```bash
npm run dev
```

The development server will usually be available at:

```text
http://localhost:8080
```

### 🏗️ Production Build

```bash
npm run build
npm run preview
```

## 🧪 Testing and Linting

Run unit tests:

```bash
npm test
```

Watch tests during development:

```bash
npm run test:watch
```

Run lint checks:

```bash
npm run lint
```

## 📁 Project Structure

```text
src/
├── components/       Shared UI, layout, authentication, and landing components
├── contexts/         Application providers and shared state
├── hooks/            Reusable React hooks
├── integrations/     Supabase and external integrations
├── lib/              Utilities and shared application logic
├── pages/            Route-level application pages
└── test/             Test setup and test utilities

supabase/
├── functions/        Supabase Edge Functions
└── migrations/       Database schema migrations
```

## ☁️ Backend Capabilities

The Supabase layer provides:

- 🔐 User authentication
- 🗄️ Database-backed application data
- 💬 AI chat processing
- 📓 Journal analysis
- 🔍 Issue analysis
- 🎙️ Vocal vent analysis
- 🛡️ Database migrations and policies

## 🔒 Privacy and Safety

Voxlibre should be configured with appropriate:

- 🔑 Environment variable protection
- 🛡️ Supabase Row Level Security policies
- 🔐 Authentication rules
- 🔒 Secure API handling
- 🆘 Clear crisis and emergency guidance
- ℹ️ Transparent AI limitations

Never treat AI-generated analysis as a medical diagnosis or emergency response.

**URL**: https://voxlibree.netlify.app/

## ⚠️ Disclaimer

Voxlibre does not provide professional therapy or emergency mental-health services. Users experiencing immediate danger or a medical emergency should contact local emergency services or a qualified professional.
