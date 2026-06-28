# ASGN.IN — Assign. Track. Done.

Modern SaaS task management and team collaboration platform for Indian SMEs, CA firms, logistics companies, agencies, and operations teams.

## Tech Stack

- **Web**: Next.js 16 (App Router) + React 19 + TypeScript
- **Mobile**: React Native (Expo) with Expo Router
- **Styling**: Tailwind CSS v4 + shadcn/ui-style components
- **State**: Zustand
- **Data Fetching**: TanStack Query
- **Forms**: React Hook Form + Zod
- **Charts**: Recharts
- **Drag & Drop**: @dnd-kit
- **Animations**: Framer Motion
- **Real-time ready**: Socket.IO client

## Project Structure

```
asgn-in/              # Next.js web application
  src/
    app/              # App Router pages
      (auth)/         # Login, Register, Forgot Password
      (dashboard)/    # Authenticated app screens
      (public)/       # Landing, Pricing
    components/       # UI, layout, tasks, projects, charts
    hooks/            # Custom hooks
    stores/           # Zustand stores
    lib/              # Utils, constants, mock data
    types/            # TypeScript interfaces

asgn-in-mobile/       # React Native mobile app (Expo)
  app/                # Expo Router screens
```

## Getting Started

### Web App

```bash
cd asgn-in
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Key routes:**
- `/landing` — Marketing homepage
- `/pricing` — Pricing plans (₹ INR)
- `/login` — Authentication
- `/register` — Multi-step signup
- `/dashboard` — Main dashboard
- `/tasks` — List, Kanban, Calendar, Timeline views
- `/projects` — Project management
- `/team` — Team directory & profiles
- `/reports` — Analytics & exports
- `/inbox` — Notifications
- `/calendar` — Full calendar view
- `/settings` — Profile, org, billing, security

### Mobile App

```bash
cd asgn-in-mobile
npm install
npx expo start
```

Scan QR code with Expo Go, or run on simulator.

## Features Built

- ✅ Complete design system (Indigo/Violet brand, dark mode)
- ✅ Auth flow (login, 3-step register, forgot password with OTP)
- ✅ Collapsible sidebar + header with Cmd+K search
- ✅ Dashboard with stats, charts, activity feed
- ✅ Task management (list, kanban DnD, calendar, timeline)
- ✅ Task detail drawer with comments, subtasks, ratings
- ✅ Create task modal with validation
- ✅ Projects list/detail with tabs
- ✅ Team directory & member profiles
- ✅ Reports with Recharts visualizations
- ✅ Notifications inbox with tabs
- ✅ Calendar with month view
- ✅ Settings (7 tabs)
- ✅ Landing page + Pricing page
- ✅ React Native mobile (10 screens)

## Design Tokens

| Token | Light | Dark |
|-------|-------|------|
| Primary | `#4F46E5` | `#6366F1` |
| Background | `#F8FAFC` | `#0F172A` |
| Card | `#FFFFFF` | `#1E293B` |

---

*Paygence Business Advisors LLP, Ahmedabad*
