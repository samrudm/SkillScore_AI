import React from 'react';
import {
  Sparkles,
  ArrowRight,
  Shield,
  GraduationCap,
  CheckCircle,
  FileText,
  BarChart3,
  Award,
  Layers,
  Terminal,
  BookOpen,
  Building2,
} from 'lucide-react';

interface LandingPageProps {
  onNavigateLogin: () => void;
  onNavigateRegister: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigateLogin,
  onNavigateRegister,
}) => {
  const workflowSteps = [
    { title: 'Learn', desc: 'College Curriculum & P22CS501 Syllabus Grounding', icon: BookOpen, color: 'bg-blue-500' },
    { title: 'Practice', desc: 'Interactive Workspaces with Progressive Guidance', icon: Terminal, color: 'bg-indigo-500' },
    { title: 'Apply', desc: 'Real-World Engineering Scenarios & Dilemmas', icon: Layers, color: 'bg-purple-500' },
    { title: 'Assess', desc: 'Multi-Layer Evaluation (Deterministic + Rubric + AI)', icon: FileText, color: 'bg-cyan-500' },
    { title: 'Demonstrate', desc: 'Verifiable Process Evidence & Action Timelines', icon: Shield, color: 'bg-emerald-500' },
    { title: 'Improve', desc: 'Personalized SkillScore & Targeted Recommendations', icon: Award, color: 'bg-amber-500' },
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col font-mono selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Navigation */}
      <header className="bg-slate-950/80 backdrop-blur-2xl border-b border-cyan-500/20 sticky top-0 z-40 shadow-[0_4px_30px_rgba(0,0,0,0.6)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 flex items-center justify-center text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.4)]">
              <Sparkles className="w-5 h-5 font-bold" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-slate-100 font-mono">
                SKILLSCORE<span className="text-cyan-400">.AI</span>
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 ml-2 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 shadow-[0_0_8px_rgba(6,182,212,0.3)]">
                QUANTUM V4.2
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onNavigateLogin}
              className="text-xs font-bold text-slate-300 hover:text-cyan-400 px-3 py-2 transition-colors"
            >
              ACCESS CONSOLE
            </button>
            <button
              type="button"
              onClick={onNavigateRegister}
              className="text-xs font-bold px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)]"
            >
              REGISTER CREDENTIALS
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-cyan-500/15">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(6,182,212,0.18),rgba(255,255,255,0))]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 text-xs font-bold uppercase tracking-wider mb-6 shadow-[0_0_15px_rgba(6,182,212,0.2)]">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>P.E.S. COLLEGE OF ENGINEERING // MULTI-DEPARTMENT SIMULATION PLATFORM</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-100 tracking-tight max-w-4xl mx-auto leading-tight">
            Marks measure memory.{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-400 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(6,182,212,0.4)]">
              Simulations prove capability.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed font-sans">
            &ldquo;Traditional examinations measure theoretical understanding. SkillScore AI adds a practical simulation layer to measure how students make real engineering decisions under constraints.&rdquo;
          </p>

          <p className="mt-3 text-xs sm:text-sm text-cyan-400/90 max-w-2xl mx-auto font-mono">
            Grounding university course syllabi into novel practical challenges evaluated through verified student evidence across departments and semesters.
          </p>

          {/* Portal Navigation Action Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-lg mx-auto">
            <button
              type="button"
              onClick={onNavigateLogin}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3.5 text-xs font-mono font-bold rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 shadow-[0_0_25px_rgba(6,182,212,0.4)] transition-all hover:-translate-y-0.5"
            >
              <span>ACCESS LAB CONSOLE</span>
              <ArrowRight className="w-4 h-4 text-slate-950 font-bold" />
            </button>

            <button
              type="button"
              onClick={onNavigateRegister}
              className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-8 py-3.5 text-xs font-mono font-bold rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 shadow-[0_0_20px_rgba(6,182,212,0.15)] transition-all hover:-translate-y-0.5"
            >
              <GraduationCap className="w-4 h-4 text-cyan-400" />
              <span>STUDENT REGISTRATION</span>
            </button>
          </div>
        </div>
      </section>

      {/* Product Workflow Section */}
      <section className="py-16 cyber-glass border-b border-cyan-500/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 block mb-1">
              COMPETENCY PIPELINE ARCHITECTURE
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              FROM ACCREDITED SYLLABUS TO AUDITED COMPETENCY
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-xl mx-auto">
              Learn → Practice → Apply → Assess → Demonstrate → Improve
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workflowSteps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.title}
                  className="p-6 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-cyan-500/40 hover:shadow-[0_0_25px_rgba(6,182,212,0.15)] transition-all group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className={`w-10 h-10 rounded-xl ${step.color} text-slate-950 flex items-center justify-center font-bold shadow-md`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-black text-slate-600 group-hover:text-cyan-400 font-mono transition-colors">
                      // 0{idx + 1}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-100 mb-1.5">{step.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Comparison: Written Exam vs SkillScore AI */}
      <section className="py-16 border-b border-cyan-500/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              ELEVATING TRADITIONAL HIGHER EDUCATION EVALUATION
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-2xl mx-auto font-sans">
              SkillScore AI does not claim to replace written exams—it adds the essential practical simulation layer that accreditation bodies and modern tech industries require.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Written Exam */}
            <div className="p-6 rounded-2xl bg-slate-950/70 border border-slate-800 shadow-sm">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
                Traditional Written Exams
              </span>
              <h3 className="text-lg font-bold text-slate-200 mb-4">
                Theoretical Recall & Definitions
              </h3>
              <ul className="space-y-3 text-xs text-slate-400 font-sans">
                <li className="flex items-start space-x-2">
                  <span className="text-slate-500 font-bold">•</span>
                  <span>Tests rote memorization of software models (e.g. &ldquo;Define Agile Manifesto&rdquo;).</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-slate-500 font-bold">•</span>
                  <span>Limited single-point question papers written under 3-hour memory pressure.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-slate-500 font-bold">•</span>
                  <span>Marks do not indicate if a student can prioritize real user stories or handle team conflicts.</span>
                </li>
              </ul>
            </div>

            {/* SkillScore AI */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-cyan-950/50 via-slate-900 to-indigo-950/50 text-white shadow-xl border border-cyan-500/40 shadow-[0_0_30px_rgba(6,182,212,0.15)]">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block mb-2">
                SkillScore AI Telemetric Deck
              </span>
              <h3 className="text-lg font-bold text-cyan-300 mb-4">
                Curriculum-Grounded Practical Competency
              </h3>
              <ul className="space-y-3 text-xs text-slate-300 font-sans">
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span>Synthesizes novel industry dilemmas requiring practical decision-making.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span>Interactive workspaces: MoSCoW prioritization, BVA test cases, EVM formulas.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span>Multi-layer evaluation: Deterministic formulas, Rubrics, AI assistance & Teacher review.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-cyan-500/15 py-10 mt-auto text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="font-bold text-slate-200">
              SKILLSCORE AI // HIGHER EDUCATION SIMULATION MATRIX
            </div>
            <div className="text-[11px] text-slate-500">
              P.E.S. College of Engineering, Mandya • Autonomous Institution
            </div>
          </div>

          <div className="text-center sm:text-right text-[11px] text-cyan-400/80">
            &ldquo;Marks show memory. Skills show ability.&rdquo;
          </div>
        </div>
      </footer>
    </div>
  );
};

