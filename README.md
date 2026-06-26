# Rifa Express — Real-time Raffle Management and Digital Drawing System

<img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" /> <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" /> <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" /> <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" /> <img src="https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" />

## Introduction
Live event raffle coordination often suffers from manual entry errors, double-booked numbers, and lack of transparency during the drawing process. This system automates inventory tracking via a visual number grid, validates consecutive range purchases to prevent overlaps, and utilizes the Web Crypto API for non-deterministic random number generation. It provides a localized dashboard for organizers to manage high-volume sales on mobile and tablet devices with real-time database synchronization.

## Technical Overview
The system is built on **Next.js 14** using the **App Router** architecture for optimized client-side performance during live events. The state management is handled through custom **React Hooks**, interfacing directly with a **Supabase (PostgreSQL)** backend to ensure real-time data persistence and transaction integrity.

Key technical implementations include:
*   **Validation Logic:** Range-based availability checks implemented prior to SQL insertion to prevent race conditions or duplicate number assignments.
*   **Drawing Algorithm:** Unbiased winner selection utilizing `window.crypto.getRandomValues()` to generate cryptographically secure random indices from the pool of sold tickets.
*   **Data Persistence:** Relational schema designed for atomic operations, ensuring that bulk ticket sales (ranges) are either fully committed or rolled back on failure.
*   **UI Architecture:** High-density CSS Grid visualization optimized for low-latency interactions on mobile and tablet touchscreens, using **Tailwind CSS** for minimal runtime overhead.
*   **Audit Trail:** Automated logging of draw timestamps and winner metadata to the `sorteios` table for post-event verification.


## User Instructions
1. **Clone the repository:**
   ```bash
   git clone https://github.com/youruser/raffle-pro.git
   cd raffle-pro
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables:**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
4. **Database Schema:**
   Run the SQL provided in the `supabase/schema.sql` file within your Supabase SQL Editor to initialize the `vendas`, `sorteios`, and `configuracao` tables.
5. **Start the application:**
   ```bash
   npm run dev
   ```

## Developer Instructions
### Local Build
To generate a production build locally:
```bash
npm run build
```
### Contributing
- **Branching:** Use `feature/` for new functionality and `fix/` for bug resolution.
- **Standards:** Ensure all TypeScript interfaces are updated in `lib/types.ts`. Run `npm run lint` before committing.
- **PRs:** Maintain single-responsibility commits. Document any changes to the database schema in the PR description.

## Known Issues
- **Concurrency:** No row-level locking implemented; concurrent sales of the same number in the exact same millisecond may require a manual "Undo" if race conditions occur.
- **Authentication:** Public access by design. Secure the deployment via Vercel environment restrictions or VPN if remote access is not required.
