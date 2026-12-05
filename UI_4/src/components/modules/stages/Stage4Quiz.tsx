import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock3,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { LearningModuleSpec, QuizQuestionItem } from '../../../types/techPubs';
import { getModuleQuizQuestions } from '../../../content/techpubs/moduleQuizzesData';
import { soundEngine } from '../../../utils/soundEngine';

interface Stage4QuizProps {
  module: LearningModuleSpec;
  isStageCompleted: boolean;
  bestScore: number | null;
  rewardPoints: number;
  onCompleteQuiz: (scoreOutOfTen: number, passed: boolean) => void;
}

const QUESTION_SECONDS = 20;
const PASSING_SCORE = 7;

export const Stage4Quiz: React.FC<Stage4QuizProps> = ({
  module,
  isStageCompleted,
  bestScore,
  rewardPoints,
  onCompleteQuiz,
}) => {
  const questions: QuizQuestionItem[] = useMemo(
    () => getModuleQuizQuestions(module.id).slice(0, 10),
    [module.id]
  );

  const [quizState, setQuizState] = useState<'ready' | 'running' | 'results'>('ready');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [reviewFilter, setReviewFilter] = useState<'all' | 'missed' | 'correct'>('all');

  useEffect(() => {
    setQuizState('ready');
    setCurrentIndex(0);
    setAnswers({});
  }, [module.id]);

  const currentQuestion = questions[currentIndex];
  const selectedOption = currentQuestion ? answers[currentQuestion.id] : undefined;

  const advanceQuestion = (updatedAnswers: Record<string, number | null>) => {
    if (currentIndex + 1 < questions.length) {
      soundEngine.playClick();
      setCurrentIndex((i) => i + 1);
      setTimeLeft(QUESTION_SECONDS);
    } else {
      const finalScore = questions.reduce(
        (acc, q) => acc + (updatedAnswers[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      const passed = finalScore >= PASSING_SCORE;
      if (passed) soundEngine.playSuccessChime();
      setQuizState('results');
      onCompleteQuiz(finalScore, passed);
    }
  };

  // Countdown timer per question (advances automatically on timeout without revealing answer)
  useEffect(() => {
    if (quizState !== 'running' || !currentQuestion) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          const nextAnswers = {
            ...answers,
            [currentQuestion.id]: answers[currentQuestion.id] ?? null,
          };
          setAnswers(nextAnswers);
          advanceQuestion(nextAnswers);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [quizState, currentIndex, currentQuestion, answers]);

  const handleStartQuiz = () => {
    soundEngine.playClick();
    setAnswers({});
    setCurrentIndex(0);
    setTimeLeft(QUESTION_SECONDS);
    setReviewFilter('all');
    setQuizState('running');
  };

  // Select option without revealing right/wrong during the quiz
  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion) return;
    soundEngine.playClick();
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const score = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const percent = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
  const passed = score >= PASSING_SCORE;

  return (
    <div className="space-y-4">
      {/* READY SCREEN */}
      {quizState === 'ready' && (
        <section className="x2-grad-surface rounded-2xl p-5 sm:p-7 space-y-5 relative overflow-hidden">
          <div className="rounded-2xl p-5 bg-gradient-to-br from-purple-700 via-purple-600 to-cyan-600 text-white shadow-lg flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest bg-white/15 px-2.5 py-1 rounded-full">
                <Sparkles className="w-3 h-3" />
                {module.code} · Stage 4 Timed Assessment
              </span>
              <h2 className="text-lg sm:text-2xl font-bold">{module.title} Quiz</h2>
            </div>

            <div className="rounded-xl bg-white/15 backdrop-blur-xs px-4 py-2.5 text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-white/80">Stage Reward</div>
              <div className="text-sm sm:text-base font-extrabold">
                {isStageCompleted ? `+${rewardPoints} PTS Earned` : `+${rewardPoints} PTS on Pass`}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl p-3.5 border border-purple-200 bg-gradient-to-br from-white to-purple-50/70">
              <div className="x2-muted font-bold text-[10px] uppercase tracking-wider">Questions</div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">{questions.length} Items</div>
            </div>
            <div className="rounded-xl p-3.5 border border-cyan-200 bg-gradient-to-br from-white to-cyan-50/70">
              <div className="x2-muted font-bold text-[10px] uppercase tracking-wider">Time Limit</div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">{QUESTION_SECONDS}s / Item</div>
            </div>
            <div className="rounded-xl p-3.5 border border-emerald-200 bg-gradient-to-br from-white to-emerald-50/70">
              <div className="x2-muted font-bold text-[10px] uppercase tracking-wider">Pass Target</div>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                {PASSING_SCORE}/{questions.length} (70%)
              </div>
            </div>
          </div>

          {bestScore !== null && (
            <div className="rounded-xl px-4 py-3 border border-purple-200 bg-purple-50/60 text-xs font-semibold flex items-center justify-between">
              <span className="text-slate-700">Previous Best Score</span>
              <span className="text-purple-700 font-extrabold">
                {bestScore} / {questions.length} ({Math.round((bestScore / questions.length) * 100)}%)
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs x2-muted">
              Answer within {QUESTION_SECONDS} seconds per question. Complete all {questions.length} items to view your score and answer key.
            </p>
            <button
              type="button"
              onClick={handleStartQuiz}
              className="x2-btn-primary px-6 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>{bestScore !== null ? 'Retake Quiz' : 'Start Assessment'}</span>
            </button>
          </div>
        </section>
      )}

      {/* RUNNING SCREEN — NO RIGHT/WRONG ANSWERS SHOWN UNTIL END */}
      {quizState === 'running' && currentQuestion && (
        <section className="x2-grad-surface rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
              <div className="flex items-center gap-2">
                <span className="bg-gradient-to-r from-purple-600 to-cyan-600 text-white px-3 py-1 rounded-lg shadow-xs">
                  Question {currentIndex + 1} / {questions.length}
                </span>
                <span className="text-[11px] x2-muted hidden sm:inline">
                  {module.code} Assessment
                </span>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border tabular-nums font-extrabold ${
                  timeLeft <= 5
                    ? 'border-red-500 bg-red-50 text-red-600 animate-pulse'
                    : timeLeft <= 10
                      ? 'border-amber-400 bg-amber-50 text-amber-700'
                      : 'border-purple-200 bg-purple-50 text-purple-700'
                }`}
              >
                <Clock3 className="w-3.5 h-3.5" />
                {timeLeft}s
              </span>
            </div>

            {/* Live 20s Countdown Bar */}
            <div className="w-full h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  timeLeft <= 5
                    ? 'bg-red-500'
                    : timeLeft <= 10
                      ? 'bg-amber-500'
                      : 'bg-gradient-to-r from-purple-600 to-cyan-500'
                }`}
                style={{ width: `${Math.max(0, (timeLeft / QUESTION_SECONDS) * 100)}%` }}
              />
            </div>

            {/* Segmented Question Progress Strip */}
            <div
              className="grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${questions.length}, minmax(0, 1fr))` }}
            >
              {questions.map((q, idx) => {
                const answered = answers[q.id] !== undefined;
                return (
                  <div
                    key={q.id}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === currentIndex
                        ? 'bg-gradient-to-r from-purple-600 to-cyan-500'
                        : answered
                          ? 'bg-purple-400/80'
                          : 'bg-slate-200/80'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -14 }}
              transition={{ duration: 0.18 }}
              className="space-y-4"
            >
              <div className="rounded-xl p-4 border border-purple-200/70 bg-gradient-to-r from-purple-50/60 via-white to-cyan-50/40">
                <h3 className="text-base sm:text-lg font-bold leading-snug text-slate-900">
                  {currentQuestion.question}
                </h3>
              </div>

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = selectedOption === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full text-left rounded-xl p-3.5 border text-xs sm:text-sm transition flex items-center gap-3 cursor-pointer ${
                        isSelected
                          ? 'border-purple-600 bg-gradient-to-r from-purple-50 via-white to-cyan-50 font-bold shadow-sm ring-2 ring-purple-500/20'
                          : 'x2-tile hover:border-purple-400'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                          isSelected
                            ? 'bg-gradient-to-br from-purple-600 to-cyan-500 text-white'
                            : 'x2-badge-purple'
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1 text-slate-800">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          <div
            className="flex items-center justify-between gap-3 pt-3 border-t"
            style={{ borderColor: 'var(--tp-border)' }}
          >
            <span className="text-xs x2-muted">
              {selectedOption !== undefined && selectedOption !== null
                ? 'Choice recorded — click Next to continue.'
                : 'Select an option to continue.'}
            </span>
            <button
              type="button"
              disabled={selectedOption === undefined || selectedOption === null}
              onClick={() => advanceQuestion(answers)}
              className="x2-btn-primary px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{currentIndex + 1 < questions.length ? 'Next Question' : 'Submit & View Results'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* RESULTS SCREEN — FULL BREAKDOWN AT THE END */}
      {quizState === 'results' && (
        <section className="x2-grad-surface rounded-2xl p-5 sm:p-6 space-y-5">
          <div
            className={`rounded-2xl p-5 text-white shadow-lg flex flex-wrap items-center justify-between gap-4 ${
              passed
                ? 'bg-gradient-to-br from-emerald-600 via-purple-600 to-cyan-600'
                : 'bg-gradient-to-br from-amber-600 via-purple-700 to-slate-800'
            }`}
          >
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest inline-flex items-center gap-1.5 bg-white/15 px-2.5 py-1 rounded-full">
                <Sparkles className="w-3 h-3" />
                {passed ? 'Assessment Passed!' : 'Below 70% Pass Threshold'}
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold">
                Final Score: {score} / {questions.length} ({percent}%)
              </h2>
            </div>

            <div className="rounded-xl bg-white/15 backdrop-blur-xs px-4 py-2.5 flex items-center gap-2.5 text-xs">
              <Award className="w-5 h-5 text-white" />
              <div>
                <div className="text-white/80 text-[10px] font-bold uppercase">Stage 4 Reward</div>
                <div className="font-extrabold text-sm">
                  {passed || isStageCompleted ? `+${rewardPoints} PTS Awarded` : `0 / ${rewardPoints} PTS`}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider x2-muted">
              Question-by-Question Review
            </span>
            <div className="inline-flex gap-1 p-1 rounded-xl x2-tile text-[11px] font-bold">
              {(['all', 'missed', 'correct'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setReviewFilter(f)}
                  className={`px-2.5 py-1 rounded-lg capitalize cursor-pointer ${
                    reviewFilter === f ? 'x2-btn-primary' : 'x2-muted'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {questions
              .filter((q) => {
                const ok = answers[q.id] === q.correctIndex;
                if (reviewFilter === 'correct') return ok;
                if (reviewFilter === 'missed') return !ok;
                return true;
              })
              .map((q, idx) => {
                const userAns = answers[q.id];
                const ok = userAns === q.correctIndex;
                return (
                  <div key={q.id} className="x2-tile rounded-xl p-3.5 text-xs space-y-1">
                    <div className="flex items-start justify-between gap-2 font-bold">
                      <span>
                        {idx + 1}. {q.question}
                      </span>
                      {ok ? (
                        <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                      )}
                    </div>
                    {!ok && userAns !== null && userAns !== undefined && (
                      <div className="text-red-500">
                        Your Answer: {q.options[userAns]}
                      </div>
                    )}
                    <div className="x2-muted">
                      Correct Answer: <strong className="text-current">{q.options[q.correctIndex]}</strong> —{' '}
                      {q.explanation}
                    </div>
                  </div>
                );
              })}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleStartQuiz}
              className="x2-btn-secondary px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Retry Quiz
            </button>
          </div>
        </section>
      )}
    </div>
  );
};
