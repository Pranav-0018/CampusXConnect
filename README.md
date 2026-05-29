# 🎓 CampusXConnect

CampusXConnect is a premium, fully responsive, and gamified collaboration network designed for students and faculty members. The platform facilitates campus-wide communications, project showcasing, workshop registrations, academic query resolution, and leaderboards to drive active student engagement.

---

## ✨ Features

- **Interactive 3D Hero Showcase**: Hover over the SRM University campus cards on the landing page to see responsive 3D card tilt and glare effects.
- **Unified Academic Feed**: A traditional vertical, single-column feed showing updates, announcements, and photos from students and faculty with liking, commenting, and bookmarking systems.
- **Faculty & Student Filters**: Easy toggle filters to focus feed activities by student posts or verified faculty announcements.
- **Query Desk**: A dedicated space where students can post academic doubts and get answers from verified classmates and professors.
- **Workshop & Event RSVP**: Real-time campus workshop calendars and registration tracking with instant feedback.
- **Contribution Leaderboard**: Gamified rankings displaying user scores. Earn points dynamically:
  - Showcase a Project: `+50 pts`
  - Answer a Query: `+30 pts`
  - Register for an Event: `+15 pts`
  - Share a Post: `+10 pts`
  - Get a Post Like: `+2 pts`
- **Profiles & Settings**: Custom profile pages showing student stats, department, and campus selections (supporting 6 SRM University campuses).
- **Responsive Layout**: Designed with fluid sidebar column structures that adapt smoothly from desktops to phones.
- **Theme Toggles**: Responsive Dark Mode selection toggled directly from the top navigation bar.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons.
- **Backend/Database**: Supabase (PostgreSQL, Row Level Security (RLS) policies, Stored Procedures).
- **Fallback**: LocalStorage Mock Database Mode (allows offline local testing with no setup required).

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies
Navigate to the project root and run:
```bash
npm install
```

### 2. Connect to Supabase (Optional)
To connect the platform to your live cloud database:
1. Copy the `.env.example` file and rename it to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open your `.env` file and insert your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-api-key-string
   ```
3. Initialize the database schema by copying the contents of `schema.sql` into the **SQL Editor** on your Supabase dashboard and clicking **Run**.

*Note: If no `.env` credentials are provided, the app automatically runs in **Mock Storage Mode**, preserving all states in your browser's local storage.*

### 3. Run Development Server
Start the local server:
```bash
npm run dev
```
Open `http://localhost:3000` to view the application in your browser.

---

## 📦 Production & Deployment

### Build the Application
Generate the production-ready static bundle inside the `dist/` directory:
```bash
npm run build
```

### Preview the Build
Run the optimized production build locally:
```bash
npm run preview
```

### Deploying to Vercel/Netlify
This project includes pre-configured rewrite files for Single Page Applications (SPAs):
- `vercel.json`: Handles URL rewrites for Vercel.
- `public/_redirects`: Handles URL rewrites for Netlify/Cloudflare.

Simply import the GitHub repository, add your `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Environment Variables settings, and trigger a build!
