# SkillScore AI

> **"Marks show memory. Skills show ability."**  
> *An AI-Driven Framework for Curriculum-Grounded Practical Competency Assessment and Personalized Skill Development in Higher Education*

---

## 🏛️ Course & Institutional Grounding

- **Institution:** P.E.S. College of Engineering, Mandya
- **Department:** Computer Science and Engineering
- **Course:** Software Engineering and Management
- **Course Code:** P22CS501
- **Semester:** V | **Credits:** 3 | **Teaching Hours:** 40
- **Examination Scheme:** CIE: 50 Marks | SEE: 50 Marks

---

## 💡 What is SkillScore AI?

Traditional university examinations evaluate theoretical definitions and rote recall (e.g., *"Define the Agile Manifesto"*). **SkillScore AI** introduces an authentic practical layer to assess how engineering students actually apply academic concepts to novel, realistic engineering dilemmas.

### The Complete End-to-End Workflow:
```
College Curriculum (P22CS501)
  → Syllabus Processing (Units I to V)
  → Learning Outcome Mapping (CO1 to CO5, Bloom L2-L4)
  → AI Practical Challenge Generation
  → Teacher Review & Rubric Calibration
  → Challenge Publication to Student Library
  → Student Performance in Interactive Workspaces
  → Process Evidence Collection & Action Timelines
  → Multi-Layer Evaluation (Deterministic + Rubric + AI)
  → SkillScore Generation (0-100)
  → Strengths & Competency Gap Analysis
  → Personalized Recommendations
  → Improved Practical Competency
```

---

## 🛠️ Technology Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS, Lucide Icons, Recharts Analytics
- **Backend:** Supabase (PostgreSQL, Supabase Auth, Row Level Security, Storage) + Resilient Client Architecture
- **AI Engine:** Configurable LLM integration (Gemini 1.5 Pro / OpenAI GPT-4o) with curriculum grounding and deterministic fallback for offline/demonstration reliability.
- **Evaluation Engine:** 4-Layer Hybrid Engine:
  1. *Layer 1:* Deterministic validation (EVM formulas, IEEE 829 test cases, MoSCoW completeness, Risk exposure matrix)
  2. *Layer 2:* Weighted Rubric Evaluation (Criteria summing to 100%, 4 performance tiers)
  3. *Layer 3:* AI-Assisted Qualitative Assessment (Reasoning, trade-offs, and behavioral action engagement)
  4. *Layer 4:* Faculty Review & Score Override with recorded rationale

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js (v18+)
- npm (v9+)

### 2. Installation
```bash
# Clone the repository
git clone <repo-url>
cd 7th_sem

# Install dependencies
npm install
```

### 3. Environment Configuration
Create a `.env` file in the project root (see `.env.example`):
```env
# Optional: Live Supabase project credentials
# If omitted, platform seamlessly uses the resilient offline repository
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Optional: External AI Provider Keys
# If omitted, platform uses curriculum-grounded algorithmic generation
VITE_GEMINI_API_KEY=your-gemini-api-key
VITE_OPENAI_API_KEY=your-openai-api-key
```

### 4. Running Locally
```bash
# Start Vite development server
npm run dev

# Or build for production preview
npm run build
npm run preview
```
Visit `http://localhost:3000` in your web browser.

---

## 👥 Demo Accounts (One-Click Instant Access)

The application provides instant 1-click login buttons on both the landing and login pages:

| Role | Name | Email | Password | Primary Capabilities |
| :--- | :--- | :--- | :--- | :--- |
| **Faculty / Teacher** | Dr. Ramesh Rao | `ramesh.rao@pesce.ac.in` | `Pass@1234` | Syllabus Explorer, AI Challenge Generator, Rubric Editor, Student Attempts, Evaluation Overrides, Class Analytics |
| **Student** | Arjun Sharma | `arjun.sharma@pesce.ac.in` | `Pass@1234` | Practice & Assessment Workspaces, Action Timeline Tracking, SkillScore Results, Personalized Recommendations |
| **Student 2** | Pooja Hegde | `pooja.hegde@pesce.ac.in` | `Pass@1234` | Comparative student cohort data |

---

## 🧪 Demonstration Walkthrough for Evaluators

### Step 1: Faculty Scenario Generation & Publication
1. Log in using **Faculty Demo** (Dr. Ramesh Rao).
2. Open **Syllabus Explorer** from the sidebar.
3. Select **Unit II — Agile and Lean Software Development**, select **Agile Methods**, and map to **CO2 (L3 Apply)**.
4. Click **"Generate Challenge from Selection"**.
5. Inspect the generated real-world FinTech startup scenario.
6. Review the Rubric tab (verifying weights add up to 100%).
7. Click **"Publish to Student Library"**.

### Step 2: Student Practical Workspace & Evidence Collection
1. Switch to **Student Demo** (Arjun Sharma) using the top-bar role switcher.
2. Open **My Challenges**.
3. Select the published challenge and choose **"Start Formal Assessment"**.
4. Complete the specialized interactive workspace:
   - For Requirements: Classify Functional vs Non-Functional requirements, resolve ambiguous statements with quantitative SLAs, and set MoSCoW priorities.
   - For Agile: Select Scrum/XP, allocate Fibonacci story points, and formulate mid-sprint change protocols.
   - For Testing: Construct IEEE 829 test cases testing Boundary Value Analysis (BVA) and negative edge cases.
   - For EVM: Input Planned Value (PV), Earned Value (EV), Actual Cost (AC) and verify real-time programmatic calculations of CV, SV, CPI, and SPI.
5. Notice that every action is timestamped in the background.
6. Click **"Complete & Submit Challenge"**.

### Step 3: Multi-Layer Evaluation & SkillScore Results
1. The system immediately executes Layer 1 deterministic validation, Layer 2 rubric scoring, and Layer 3 qualitative AI assessment.
2. View the resulting **SkillScore** (e.g. 86/100).
3. Inspect the **Action Timeline** showing the exact sequence of student decisions.
4. View the **Personalized Next Challenge Recommendation** automatically generated to address the student's weakest demonstrated competency.

### Step 4: Faculty Evaluation Inspection & Score Override
1. Switch back to **Faculty Mode**.
2. Open **Student Attempts** and select the submission.
3. Inspect the student's workspace data and action timeline.
4. Click **"Adjust Faculty Score"**, record a teacher rationale (e.g. *"Awarding +3 bonus marks for exemplary BVA edge-case testing"*), and finalize.
5. Open **Class Analytics** to see the real-time Course Outcome (CO1 to CO5) attainment radar and unit-wise performance charts updated from database records!

---

## 🗄️ Database Architecture & Supabase Setup

The database schema is defined in `supabase/migrations/20261109000000_init_skillscore.sql`.

### Core Normalized Tables:
- `profiles`: User identities, roles (Teacher, Student), institution, semester.
- `courses`: P22CS501 course metadata, credits, CIE/SEE marks.
- `syllabus_units`: 5 Units with hours and self-study topics.
- `syllabus_topics`: Individual curriculum topics and subtopics.
- `course_outcomes`: CO1 to CO5 descriptions, Bloom levels (L2 to L4).
- `challenges`: Scenarios, problem statements, rubrics, difficulty, status.
- `challenge_attempts`: Student attempt sessions in practice or assessment mode.
- `student_actions`: Timestamped process evidence timeline records.
- `submissions`: Raw structured workspace payloads.
- `evaluations`: Deterministic score, rubric score, AI score, teacher adjusted score, final SkillScore, criterion breakdowns.
- `student_competencies`: Aggregated competency profile per student.
- `recommendations`: Adaptive personalized challenges mapped to competency gaps.

### Row Level Security (RLS):
- Students can only view published challenges, submit their own work, and view their own evaluations.
- Teachers can create, edit, publish challenges, review all submissions for their course, and override evaluations.

---

## 📦 Production Verification

To verify production bundle hygiene:
```bash
npm run build
```
Build output:
```
dist/index.html                     1.33 kB
dist/assets/index.css              42.75 kB
dist/assets/vendor-icons.js        32.33 kB
dist/assets/vendor-supabase.js    228.75 kB
dist/assets/index.js              329.54 kB
dist/assets/vendor-charts.js      559.75 kB
✓ built in 1.45s with 0 errors
```

---

## 📜 Academic Integrity Note

SkillScore AI is designed as a formative and authentic practical assessment tool to complement traditional university examinations. Process evidence logging documents student decision workflows but does not replace faculty academic discretion.

