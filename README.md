# 404found.art

Creative portfolio & technical blog by andrew. Showcasing VFX, motion graphics, and development projects with AI-powered content processing.

**Built with**: [Tailwind Plus Studio](https://tailwindcss.com/plus) template using [Tailwind CSS](https://tailwindcss.com) and [Next.js](https://nextjs.org).

---

## 🎉 MVP Status: README Processing Completed ✅

**Completion Date**: January 6, 2025

### What's Working
The AI-powered README processor successfully extracts project information using a two-step OpenRouter pipeline:

1. **Step 1 (GPT-4o-mini)**: Extracts basic information (title, description, tech stack, features)
2. **Step 2 (GPT-4o)**: Generates strategic insights (problem solved, business value, monetization potential)

### Test Results Summary
- ✅ **Processing**: Successful end-to-end extraction
- ✅ **Accuracy**: 82% average confidence across all fields
- ✅ **Cost**: $0.0102 per README (within $0.015 target)
- ⚠️ **Performance**: 17.1s processing time (target was <7s - needs optimization)

**Quality Highlights**:
- Excellent extraction of structured data (tech stack, features, status)
- Strong business model analysis and monetization insights
- Realistic cost estimates with detailed breakdown
- Accurate identification of target users and value propositions

**See**: Full test results documented in `plan.md` (lines 315-354)

---

## Getting Started

### Quick Start (Mac)

```bash
# Start dev server on port 3001
./01_start-server.sh
```

### Manual Setup

```bash
# Install dependencies
npm install

# Start development server on port 3001
npm run dev -- -p 3001
```

### URLs

| URL | Description |
|-----|-------------|
| http://localhost:3001 | Public site |
| http://localhost:3001/login | Admin login |
| http://localhost:3001/admin | Admin dashboard |
| http://localhost:3001/admin/projects | Manage projects |

> **Note**: Port 3001 is used to avoid conflicts with StoryFlow (port 3000)

---

## Project Structure

```
/app
  /page.tsx                 # README upload & display interface
  /api
    /process-readme        # OpenRouter processing endpoint
/components
  /ReadmeUploader.tsx      # Drag-drop upload component
  /ProcessedContent.tsx    # Display parsed results
/lib
  /openrouter.ts          # OpenRouter client setup
```

---

## Tech Stack

- **Framework**: Next.js 15 with TypeScript
- **Styling**: Tailwind CSS v4 with Framer Motion animations
- **AI Processing**: OpenRouter API (GPT-4o-mini + GPT-4o)
- **Content**: MDX support for blog posts
- **Validation**: Zod schemas

### Future Stack (Phase 2+)
- **Database**: Supabase (PostgreSQL + Auth + Realtime)
- **Storage**: Cloudflare R2 for media files
- **State Management**: React Context or Zustand

---

## Key Features

### Current (MVP)
- ✅ README file upload (drag & drop)
- ✅ AI-powered two-step extraction pipeline
- ✅ Confidence scoring for all extracted fields
- ✅ Real-time processing feedback
- ✅ Beautiful display of parsed results

### Planned (Next Phases)
- **Smart Caching & Versioning** (Phase 2)
  - Automatic README change detection
  - Version history tracking (keep last 5 extractions)
  - Cost savings: 90% reduction on unchanged READMEs
  - Side-by-side diff comparison
  - Manual reprocess controls
- Database persistence (Supabase)
- Inline editing of extracted content
- Media upload (images, videos, GIFs)
- Project publishing workflow
- Admin dashboard
- Public project pages at `/projects/[slug]`
- Creative file support (.hip, .aep, .c4d)

---

## Environment Variables

Create a `.env.local` file with:

```env
# OpenRouter API (for AI processing)
OPENROUTER_API_KEY=your_api_key_here

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3001

# Supabase (Database + Auth)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Future: Cloudflare R2 Storage
# R2_ENDPOINT=https://xxx.r2.cloudflarestorage.com
# R2_ACCESS_KEY_ID=xxx
# R2_SECRET_ACCESS_KEY=xxx
```

---

## Development Roadmap

**Phase 1: MVP** ✅ COMPLETED
- AI README processing
- Upload interface
- Results display

**Phase 2: Data Persistence** (Next)
- Supabase integration
- Smart caching with content hash detection
- Version history tracking (last 5 extractions)
- README change detection & diff view
- Save/edit functionality
- Admin dashboard foundation

**Phase 3: Publishing System**
- Public project pages
- Media upload and management
- SEO optimization

**Phase 4: Advanced Features**
- Auto-tagging system
- Rich media galleries
- Creative file handling
- Analytics dashboard

---

## Documentation

- `plan.md` - Master development plan with roadmap
- `portfolio-readme.md` - Complete feature requirements
- `CLAUDE.md` - AI assistant instructions
- `/docs` - Technical documentation and PRDs

---

## Resources

- [Tailwind CSS](https://tailwindcss.com/docs)
- [Next.js](https://nextjs.org/docs)
- [Framer Motion](https://www.framer.com/docs/)
- [MDX](https://mdxjs.com/)
- [OpenRouter API](https://openrouter.ai/docs)

---

## License

Template: [Tailwind Plus License](https://tailwindcss.com/plus/license)
Project Code: Private

---

*Last Updated: December 24, 2025*
*Status: Phase 1 MVP Complete - README Processing Functional ✅*
*Platform: macOS (port 3001)*
