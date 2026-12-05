import React, { useState } from 'react';
import { ArrowLeft, BookOpen, FileText, PenTool, ShieldCheck } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type { ApplicationTheme } from '../../types';
import { IllustrationPlayground } from './IllustrationPlayground';
import { AuthoringPlayground } from './AuthoringPlayground';
import { soundEngine } from '../../utils/soundEngine';
import '../modules/ModuleWorkspace.css';

interface PlaygroundPageProps {
  theme: ApplicationTheme;
  onBackToModules: () => void;
}

export const PlaygroundPage: React.FC<PlaygroundPageProps> = ({
  onBackToModules,
}) => {
  const [workspace, setWorkspace] = useState<'illustration' | 'authoring'>('illustration');

  const switchWorkspace = (next: 'illustration' | 'authoring') => {
    if (next === workspace) return;
    soundEngine.playTabSwitch();
    setWorkspace(next);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="x2-modules-shell min-h-screen pt-28 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          {/* Premium Engineering Workspace Command Bar */}
          <section
            className="x2-grad-surface rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
            data-playground-panel
          >
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onBackToModules}
                className="x2-btn-secondary px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-purple-600" />
                <BookOpen className="w-3.5 h-3.5" />
                <span>Modules</span>
              </button>

              <div className="h-5 w-px hidden sm:block" style={{ backgroundColor: 'var(--tp-border)' }} />

              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-purple-700">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Authenticated Student Sandbox</span>
                </div>
                <h1 className="text-base sm:text-lg font-bold leading-tight text-slate-900">
                  X2-iDoc Engineering Playground
                </h1>
              </div>
            </div>

            <div className="inline-flex p-1 rounded-xl x2-tile gap-1 shadow-sm" role="tablist" aria-label="Playground workspace">
              <button
                type="button"
                role="tab"
                aria-selected={workspace === 'illustration'}
                onClick={() => switchWorkspace('illustration')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  workspace === 'illustration' ? 'x2-btn-primary' : 'x2-muted hover:text-purple-700'
                }`}
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>Technical Illustrator</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={workspace === 'authoring'}
                onClick={() => switchWorkspace('authoring')}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
                  workspace === 'authoring' ? 'x2-btn-primary' : 'x2-muted hover:text-purple-700'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Technical Author</span>
              </button>
            </div>
          </section>

          <AnimatePresence mode="wait">
            <motion.div
              key={workspace}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {workspace === 'illustration' ? <IllustrationPlayground /> : <AuthoringPlayground />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </MotionConfig>
  );
};

export default PlaygroundPage;
