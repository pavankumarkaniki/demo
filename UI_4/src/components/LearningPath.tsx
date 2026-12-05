
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock3,
  Compass,
  LockKeyhole,
} from 'lucide-react';

import { ApplicationTheme } from '../types';
import { learningModules } from '../content/learningContent';
import './LearningPath.css';

interface LearningPathProps {
  theme: ApplicationTheme;
  onBack: () => void;
  onOpenModule: (slug: string) => void;
}

export default function LearningPath({
  theme,
  onBack,
  onOpenModule,
}: LearningPathProps) {
  const isCad = theme === 'cad-paper';
  const availableModule = learningModules[0];

  return (
    <main
      className={`learning-path-page min-h-screen pt-28 pb-20 ${
        isCad
          ? 'cad-grid-light text-slate-900'
          : 'bg-[#090a0f] text-white'
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 space-y-8">

        {/* BACK TO DASHBOARD */}
        <button
          onClick={onBack}
          className="learning-path-back inline-flex items-center gap-2 font-mono text-xs font-bold text-purple-500 hover:text-purple-400 cursor-pointer"
        >
          <ArrowLeft size={14} />
          STUDENT DASHBOARD
        </button>

        {/* LEARNING PATH HERO */}
        <section
          className={`learning-path-hero rounded-3xl border p-7 sm:p-10 overflow-hidden relative ${
            isCad
              ? 'bg-white border-slate-300'
              : 'bg-[#11131c] border-[#222638]'
          }`}
        >
          {/* Animated Purple Glow */}
          <div className="learning-path-glow absolute -right-16 -top-20 w-72 h-72 rounded-full bg-purple-600/10 blur-3xl" />

          <div className="learning-path-hero-content relative max-w-3xl space-y-4">

            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-widest text-purple-500 uppercase">
              <Compass size={16} />
              Your learning path
            </div>

            <h1 className="text-3xl sm:text-5xl font-display font-bold">
              From engineering student to technical-publication professional
            </h1>

            <p
              className={`text-base sm:text-lg leading-relaxed ${
                isCad ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              Learn by inspecting products, making engineering decisions
              and creating usable technical information—not by clicking
              through slides.
            </p>

          </div>
        </section>

        {/* FOUNDATION STAGE */}
        <section className="learning-path-stage space-y-4">

          {/* STAGE HEADING */}
          <div className="flex items-end justify-between gap-4">

            <div>
              <p className="font-mono text-xs font-bold text-emerald-500 uppercase tracking-widest">
                Foundation stage
              </p>

              <h2 className="text-2xl font-bold">
                Start with industry discovery
              </h2>
            </div>

            <span className="font-mono text-xs text-slate-500 whitespace-nowrap">
              1 MODULE AVAILABLE
            </span>

          </div>

          {/* AVAILABLE MODULE CARD */}
          {availableModule && (
            <article
              className={`learning-module-card rounded-2xl border p-6 sm:p-8 grid lg:grid-cols-[1fr_auto] gap-8 items-center ${
                isCad
                  ? 'bg-white border-purple-200 shadow-lg'
                  : 'bg-[#11131c] border-purple-500/30 shadow-2xl'
              }`}
            >

              {/* MODULE INFORMATION */}
              <div className="space-y-4">

                {/* MODULE META */}
                <div className="flex flex-wrap items-center gap-3">

                  <span className="px-2.5 py-1 rounded-md bg-purple-500/15 border border-purple-500/30 text-purple-500 font-mono text-xs font-bold">
                    {availableModule.code}
                  </span>

                  <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-500">
                    <Clock3 size={13} />
                    {availableModule.estimatedMinutes} MIN
                  </span>

                  <span className="font-mono text-xs text-emerald-500 font-bold">
                    AVAILABLE
                  </span>

                </div>

                {/* MODULE TITLE */}
                <div>
                  <h3 className="text-2xl sm:text-3xl font-bold">
                    {availableModule.title}
                  </h3>

                  <p
                    className={`mt-2 leading-relaxed ${
                      isCad ? 'text-slate-600' : 'text-slate-400'
                    }`}
                  >
                    {availableModule.promise}
                  </p>
                </div>

                {/* TARGET AUDIENCE */}
                <p className="font-mono text-xs text-slate-500">
                  DESIGNED FOR: {availableModule.audience.toUpperCase()}
                </p>

              </div>

              {/* OPEN MODULE BUTTON */}
              <button
                onClick={() => onOpenModule(availableModule.slug)}
                className="learning-module-button min-w-56 px-5 py-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                <BookOpen size={17} />
                OPEN MODULE
                <ArrowRight size={15} className="learning-button-arrow" />
              </button>

            </article>
          )}

          {/* LOCKED LEARNING PATH */}
          <div
            className={`learning-path-locked rounded-2xl border border-dashed p-6 flex items-center gap-4 ${
              isCad
                ? 'bg-slate-50 border-slate-300 text-slate-500'
                : 'bg-[#0d0f16] border-[#2b3042] text-slate-500'
            }`}
          >

            <LockKeyhole
              size={20}
              className="learning-lock-icon shrink-0"
            />

            <div>
              <p className="font-bold">
                The remaining learning path follows this foundation.
              </p>

              <p className="text-sm">
                Later modules will be added after the Module 1 experience
                is validated.
              </p>
            </div>

          </div>

        </section>
      </div>
    </main>
  );
}