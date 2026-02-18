# Job Application Agent

Automate job applications with AI. Set up your profile and resume, then paste a job application URL to fill forms automatically.

## Prerequisites

- Node.js 20.9+
- Docker (for PostgreSQL)
- OpenAI API key

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start PostgreSQL**
   ```bash
   docker compose up -d
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env and add your OPENAI_API_KEY
   ```

4. **Run database migrations**
   ```bash
   npm run db:migrate
   ```

5. **Start the app**
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000).

## Usage

1. **Setup** – Add your profile (name, email, phone, address) and upload a resume (PDF or DOC/DOCX).
2. **Apply** – Paste a job application URL and click Start. A browser opens and the agent fills the form.
3. **Review** – When the form is filled, review it in the browser, then click Submit in the app.
4. **Q&A** – View and edit answers the agent has asked (e.g. "Are you a US citizen?").
5. **History** – See all applications you’ve filled.

## Tech Stack

- Next.js 16.1.6 (App Router)
- Tailwind CSS + shadcn/ui
- Prisma + PostgreSQL
- HyperAgent (Playwright + OpenAI) for form filling
- pdf-parse + mammoth for resume parsing

## Scripts

- `npm run dev` – Start dev server
- `npm run build` – Build for production
- `npm run start` – Start production server
- `npm run db:migrate` – Run Prisma migrations
- `npm run db:studio` – Open Prisma Studio
