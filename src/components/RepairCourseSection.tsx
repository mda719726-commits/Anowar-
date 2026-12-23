import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  HelpCircle,
  Wrench,
} from 'lucide-react';
import { IMAGE_ASSETS } from '../data/defaultData';
import {
  COURSE_CATEGORY_LABELS,
  COURSE_LEVEL_LABELS,
  type CourseCategory,
  type CourseLesson,
} from '../types';

interface RepairCourseSectionProps {
  lessons: CourseLesson[];
  facebookUrl: string;
  onJumpToComponent: (componentKey: string) => void;
}

const PROGRESS_STORAGE_KEY = 'gmps_completed_lessons_v1';

export function RepairCourseSection({
  lessons,
  facebookUrl,
  onJumpToComponent,
}: RepairCourseSectionProps) {
  const [filterCat, setFilterCat] = useState<'all' | CourseCategory>('all');
  const [activeId, setActiveId] = useState<string>(lessons[0]?.id || '');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [toolsImgFailed, setToolsImgFailed] = useState(false);

  useEffect(() => {
    if (!lessons.some((l) => l.id === activeId) && lessons.length > 0) {
      setActiveId(lessons[0].id);
    }
  }, [lessons, activeId]);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(completedIds));
    } catch {
      // ignore storage errors
    }
  }, [completedIds]);

  const filtered = filterCat === 'all' ? lessons : lessons.filter((l) => l.category === filterCat);
  const activeLesson =
    filtered.find((l) => l.id === activeId) || filtered[0] || lessons[0] || null;

  const toggleComplete = (id: string) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectLesson = (id: string) => {
    setActiveId(id);
    setSelectedOption(null);
  };

  const progressPct = lessons.length
    ? Math.round((completedIds.filter((id) => lessons.some((l) => l.id === id)).length / lessons.length) * 100)
    : 0;

  return (
    <section id="course" className="scroll-mt-20 py-14 sm:py-16 bg-white border-y border-[#D7E2DD]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#B45309] mb-2">
              ফ্রি মোবাইল রিপেয়ার কোর্স · Free Learning Modules
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0D211B]">
              শুরু থেকে Android মোবাইল রিপেয়ার ও কম্পোনেন্টস শিখুন
            </h2>
            <p className="text-sm sm:text-base text-[#4A6058] mt-2">
              প্রতিটি পাঠে সহজ বাংলা ও ইংরেজিতে সমস্যার লক্ষণ, চেক করার ধাপ, সতর্কতা এবং ছোট কুইজ রয়েছে। সরাসরি হাতে-কলমে শিখতে আমাদের Facebook পেইজে যুক্ত হন।
            </p>
          </div>

          <div className="w-full lg:w-72 shrink-0">
            <div className="flex items-center justify-between text-xs font-medium text-[#4A6058] mb-1.5">
              <span>আপনার কোর্স অগ্রগতি</span>
              <span className="font-mono tabular-nums text-[#006A4E] font-semibold">
                {progressPct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-[#E8F3EF] overflow-hidden">
              <div
                className="h-full bg-[#006A4E] transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Category Filter Tabs (Interactive controls) */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F0F5F2] rounded-lg w-fit mb-6">
          <button
            type="button"
            onClick={() => setFilterCat('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              filterCat === 'all'
                ? 'bg-[#006A4E] text-white'
                : 'text-[#4A6058] hover:text-[#0D211B]'
            }`}
          >
            সব পাঠ ({lessons.length})
          </button>
          {(Object.keys(COURSE_CATEGORY_LABELS) as CourseCategory[]).map((cat) => {
            const count = lessons.filter((l) => l.category === cat).length;
            if (count === 0) return null;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filterCat === cat
                    ? 'bg-[#006A4E] text-white'
                    : 'text-[#4A6058] hover:text-[#0D211B]'
                }`}
              >
                {COURSE_CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>

        {!activeLesson ? (
          <div className="border border-[#D7E2DD] rounded-xl p-10 text-center text-[#4A6058]">
            এই ক্যাটাগরিতে এখনো কোনো পাঠ যোগ করা হয়নি।
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Lesson Selector List */}
            <div className="lg:col-span-4 space-y-2">
              {filtered.map((lesson, idx) => {
                const isSelected = lesson.id === activeLesson.id;
                const isDone = completedIds.includes(lesson.id);
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => handleSelectLesson(lesson.id)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E8F3EF] border-[#006A4E]'
                        : 'bg-[#FBFDFC] border-[#D7E2DD] hover:border-[#006A4E]/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs text-[#4A6058] font-mono tabular-nums">
                          {String(lesson.order || idx + 1).padStart(2, '0')} · {COURSE_LEVEL_LABELS[lesson.level]} · {lesson.durationMin} মিনিট
                        </p>
                        <h3 className="text-sm sm:text-base font-bold text-[#0D211B] mt-1 leading-snug">
                          {lesson.titleBn}
                        </h3>
                        <p className="text-xs text-[#4A6058] mt-0.5 truncate">{lesson.titleEn}</p>
                      </div>
                      {isDone && (
                        <CheckCircle2
                          className="w-4 h-4 text-[#006A4E] shrink-0 mt-1"
                          aria-label="Completed"
                        />
                      )}
                    </div>
                  </button>
                );
              })}

              {/* Supporting tools photo card */}
              <div className="hidden lg:block pt-4">
                <div className="rounded-xl overflow-hidden border border-[#D7E2DD] bg-[#F6F9F7]">
                  {!toolsImgFailed ? (
                    <img
                      src={IMAGE_ASSETS.solderingTools}
                      alt="Android mobile servicing soldering tools neatly arranged on green mat"
                      referrerPolicy="no-referrer"
                      onError={() => setToolsImgFailed(true)}
                      className="w-full h-40 object-cover"
                    />
                  ) : (
                    <div className="h-40 flex items-center justify-center bg-[#E8F3EF]">
                      <Wrench className="w-8 h-8 text-[#006A4E]" />
                    </div>
                  )}
                  <div className="p-4">
                    <p className="text-sm font-bold text-[#0D211B]">হাতে-কলমে শিখতে চান?</p>
                    <p className="text-xs text-[#4A6058] mt-1 leading-relaxed">
                      দোকানের বাস্তব রিপেয়ার ভিডিও ও প্র্যাকটিক্যাল আপডেট পেতে আমাদের Facebook পেইজ ফলো করুন।
                    </p>
                    <a
                      href={facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D92626] hover:underline"
                    >
                      <span>Facebook পেইজে যান</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Active Lesson Reader */}
            <article className="lg:col-span-8 bg-[#FBFDFC] border border-[#D7E2DD] rounded-xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#DCE5E1]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A6058] mb-2">
                    <span className="font-semibold text-[#006A4E]">
                      {COURSE_CATEGORY_LABELS[activeLesson.category]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{COURSE_LEVEL_LABELS[activeLesson.level]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {activeLesson.durationMin} মিনিট
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold text-[#0D211B]">{activeLesson.titleBn}</h3>
                  <p className="text-sm text-[#4A6058] font-medium mt-0.5">
                    {activeLesson.titleEn}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onJumpToComponent(activeLesson.componentKey)}
                    className="px-3 py-2 rounded-lg border border-[#D7E2DD] bg-white text-xs font-semibold text-[#0D211B] hover:bg-[#E8F3EF] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    বোর্ডে দেখুন
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleComplete(activeLesson.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      completedIds.includes(activeLesson.id)
                        ? 'bg-[#006A4E] text-white'
                        : 'bg-[#FEF8DC] text-[#78350F] hover:bg-[#FDE68A]'
                    }`}
                  >
                    {completedIds.includes(activeLesson.id) ? 'সম্পন্ন হয়েছে' : 'সম্পন্ন চিহ্নিত করুন'}
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-base text-[#0D211B] font-medium leading-relaxed">
                  {activeLesson.summary}
                </p>
                <p className="text-sm sm:text-[15px] text-[#4A6058] leading-relaxed">
                  {activeLesson.explanation}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div className="space-y-2.5">
                  <h4 className="text-sm font-bold text-[#0D211B] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#D92626]" />
                    <span>সমস্যার লক্ষণ (Symptoms)</span>
                  </h4>
                  <ul className="space-y-2 text-sm text-[#4A6058]">
                    {activeLesson.symptoms.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#D92626] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-sm font-bold text-[#0D211B] flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#006A4E]" />
                    <span>চেক করার ধাপ (Check Steps)</span>
                  </h4>
                  <ol className="space-y-2 text-sm text-[#4A6058]">
                    {activeLesson.checkSteps.map((step, i) => (
                      <li key={step} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs font-semibold text-[#006A4E] bg-[#E8F3EF] w-5 h-5 rounded flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="bg-[#FEF8DC] rounded-lg p-4 text-sm text-[#78350F] flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
                <p>
                  <span className="font-semibold">গুরুত্বপূর্ণ সতর্কতা: </span>
                  {activeLesson.safetyTip}
                </p>
              </div>

              {/* Interactive Quiz */}
              <div className="pt-5 border-t border-[#DCE5E1] space-y-3">
                <h4 className="text-sm font-bold text-[#0D211B] flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#006A4E]" />
                  <span>নিজেকে যাচাই করুন (Quick Quiz)</span>
                </h4>
                <p className="text-sm font-medium text-[#0D211B]">{activeLesson.quizQuestion}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeLesson.quizOptions.map((opt, idx) => {
                    const picked = selectedOption === idx;
                    const isRight = idx === activeLesson.quizAnswerIndex;
                    let cls =
                      'bg-white border-[#D7E2DD] text-[#0D211B] hover:border-[#006A4E]';
                    if (selectedOption !== null) {
                      if (isRight) cls = 'bg-[#E8F3EF] border-[#006A4E] text-[#004F3A] font-semibold';
                      else if (picked) cls = 'bg-[#FEECEB] border-[#D92626] text-[#991B1B]';
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setSelectedOption(idx);
                          if (idx === activeLesson.quizAnswerIndex && !completedIds.includes(activeLesson.id)) {
                            toggleComplete(activeLesson.id);
                          }
                        }}
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-sm transition-colors cursor-pointer ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {selectedOption !== null && (
                  <p
                    className={`text-xs font-semibold ${
                      selectedOption === activeLesson.quizAnswerIndex
                        ? 'text-[#006A4E]'
                        : 'text-[#D92626]'
                    }`}
                  >
                    {selectedOption === activeLesson.quizAnswerIndex
                      ? 'সঠিক উত্তর! পাঠটি আপনার অগ্রগতিতে সম্পন্ন হিসেবে যুক্ত হয়েছে।'
                      : 'ঠিক হয়নি — সঠিক উত্তরটি সবুজ রঙে দেখানো হয়েছে, আবার চেষ্টা করুন।'}
                  </p>
                )}
              </div>

              {/* Direct Shop Facebook CTA inside every lesson */}
              <div className="rounded-xl bg-[#006A4E] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-base font-bold text-[#FACC15]">
                    এই কাজটি বাস্তবে শিখতে বা মোবাইল রিপেয়ার করাতে চান?
                  </h4>
                  <p className="text-sm text-white/90 mt-1">
                    আমাদের দোকানের লাইভ কাজের আপডেট, পরামর্শ ও সরাসরি বুকিংয়ের জন্য Facebook পেইজে যোগাযোগ করুন।
                  </p>
                </div>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#D92626] text-white text-sm font-semibold hover:bg-[#B91C1C] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Facebook পেইজে যান</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </article>
          </div>
        )}
      </div>
    </section>
  );
}
