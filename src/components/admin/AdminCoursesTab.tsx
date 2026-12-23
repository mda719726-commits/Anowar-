import { useState, type FormEvent } from 'react';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { Database, Edit3, Plus, Trash2, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../lib/firebase';
import { DEFAULT_COURSE_LESSONS, DEFAULT_SERVICES, MOTHERBOARD_COMPONENTS } from '../../data/defaultData';
import {
  COURSE_CATEGORY_LABELS,
  COURSE_LEVEL_LABELS,
  type CourseCategory,
  type CourseLesson,
  type CourseLevel,
} from '../../types';

interface AdminCoursesTabProps {
  lessons: CourseLesson[];
  hasCloudCourses: boolean;
  hasCloudServices: boolean;
  onToast: (text: string, type: 'success' | 'error') => void;
  onRefresh: () => Promise<void>;
}

export function AdminCoursesTab({
  lessons,
  hasCloudCourses,
  hasCloudServices,
  onToast,
  onRefresh,
}: AdminCoursesTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CourseLesson | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const [order, setOrder] = useState('1');
  const [titleBn, setTitleBn] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [category, setCategory] = useState<CourseCategory>('hardware');
  const [level, setLevel] = useState<CourseLevel>('beginner');
  const [componentKey, setComponentKey] = useState('cpu');
  const [durationMin, setDurationMin] = useState('12');
  const [summary, setSummary] = useState('');
  const [explanation, setExplanation] = useState('');
  const [symptomsText, setSymptomsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [safetyTip, setSafetyTip] = useState('');
  const [quizQuestion, setQuizQuestion] = useState('');
  const [quizOptionsText, setQuizOptionsText] = useState('');
  const [quizAnswerIndex, setQuizAnswerIndex] = useState('0');

  const openNew = () => {
    setEditing(null);
    setOrder(String(lessons.length + 1));
    setTitleBn('');
    setTitleEn('');
    setCategory('hardware');
    setLevel('beginner');
    setComponentKey('cpu');
    setDurationMin('12');
    setSummary('');
    setExplanation('');
    setSymptomsText('');
    setStepsText('');
    setSafetyTip('');
    setQuizQuestion('');
    setQuizOptionsText('অপশন ১\nঅপশন ২\nঅপশন ৩\nঅপশন ৪');
    setQuizAnswerIndex('0');
    setModalOpen(true);
  };

  const openEdit = (l: CourseLesson) => {
    setEditing(l);
    setOrder(String(l.order));
    setTitleBn(l.titleBn);
    setTitleEn(l.titleEn);
    setCategory(l.category);
    setLevel(l.level);
    setComponentKey(l.componentKey);
    setDurationMin(String(l.durationMin));
    setSummary(l.summary);
    setExplanation(l.explanation);
    setSymptomsText(l.symptoms.join('\n'));
    setStepsText(l.checkSteps.join('\n'));
    setSafetyTip(l.safetyTip);
    setQuizQuestion(l.quizQuestion);
    setQuizOptionsText(l.quizOptions.join('\n'));
    setQuizAnswerIndex(String(l.quizAnswerIndex));
    setModalOpen(true);
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      if (!hasCloudCourses) {
        DEFAULT_COURSE_LESSONS.forEach((l) => {
          batch.set(doc(db, 'courses', l.id), {
            ...l,
            order: l.order,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
      }
      if (!hasCloudServices) {
        DEFAULT_SERVICES.forEach((s) => {
          batch.set(doc(db, 'services', s.id), {
            ...s,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
      }
      await batch.commit();
      await onRefresh();
      onToast('ডিফল্ট ৮টি কোর্স পাঠ ও সার্ভিস রেট ফায়ারবেসে যুক্ত হয়েছে।', 'success');
    } catch (err) {
      onToast('নমুনা ডেটা লোড করতে সমস্যা হয়েছে।', 'error');
      handleFirestoreError(err, OperationType.WRITE, 'courses');
    } finally {
      setSeeding(false);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const symptoms = symptomsText.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 10);
    const checkSteps = stepsText.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 10);
    const quizOptions = quizOptionsText.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 6);

    if (symptoms.length === 0 || checkSteps.length === 0 || quizOptions.length < 2) {
      onToast('অন্তত ১টি লক্ষণ, ১টি ধাপ ও ২টি কুইজ অপশন দিন।', 'error');
      return;
    }

    const ansIdx = Math.min(Math.max(0, Number(quizAnswerIndex) || 0), quizOptions.length - 1);
    const id = editing ? editing.id : `lesson-${Date.now()}`;

    setSaving(true);
    try {
      const payload = {
        order: Math.max(0, Number(order) || 1),
        titleBn: titleBn.trim().slice(0, 140),
        titleEn: titleEn.trim().slice(0, 140),
        category,
        level,
        componentKey,
        summary: summary.trim().slice(0, 400),
        explanation: explanation.trim().slice(0, 2000),
        symptoms,
        checkSteps,
        safetyTip: safetyTip.trim().slice(0, 400),
        quizQuestion: quizQuestion.trim().slice(0, 300),
        quizOptions,
        quizAnswerIndex: ansIdx,
        durationMin: Math.min(180, Math.max(1, Number(durationMin) || 10)),
        updatedAt: serverTimestamp(),
      };

      if (editing && hasCloudCourses) {
        await updateDoc(doc(db, 'courses', id), payload);
      } else {
        await setDoc(doc(db, 'courses', id), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }
      setModalOpen(false);
      await onRefresh();
      onToast('কোর্স লেসন সংরক্ষণ হয়েছে।', 'success');
    } catch (err) {
      onToast('লেসন সংরক্ষণ করা যায়নি।', 'error');
      handleFirestoreError(err, OperationType.WRITE, `courses/${id}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'courses', id));
      await onRefresh();
      onToast('কোর্স লেসন মুছে ফেলা হয়েছে।', 'success');
    } catch (err) {
      onToast('লেসন মুছতে সমস্যা হয়েছে।', 'error');
      handleFirestoreError(err, OperationType.DELETE, `courses/${id}`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0D211B]">মোবাইল রিপেয়ার কোর্স ম্যানেজার</h2>
          <p className="text-sm text-[#4A6058]">
            কাস্টমার অংশের ফ্রি কোর্স ও কম্পোনেন্টস গাইড এখান থেকে আপডেট করুন।
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {(!hasCloudCourses || !hasCloudServices) && (
            <button
              type="button"
              onClick={handleSeedDefaults}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FEF8DC] text-[#78350F] border border-[#FACC15] text-sm font-semibold hover:bg-[#FDE68A] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Database className="w-4 h-4" />
              <span>{seeding ? 'লোড হচ্ছে...' : 'ডিফল্ট কোর্স ও রেট প্রকাশ করুন'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন লেসন</span>
          </button>
        </div>
      </div>

      {!hasCloudCourses && (
        <div className="bg-[#FEF8DC] border border-[#FDE68A] rounded-xl p-4 text-sm text-[#78350F]">
          এখন কাস্টমার অংশে ডিফল্ট ৮টি পাঠ দেখানো হচ্ছে। সেগুলো নিজের মতো এডিট করতে ওপরের{' '}
          <strong>“ডিফল্ট কোর্স ও রেট প্রকাশ করুন”</strong> বাটনে একবার ক্লিক করুন।
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {lessons.map((l) => (
          <div
            key={l.id}
            className="bg-white border border-[#D7E2DD] rounded-xl p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <p className="text-xs font-mono text-[#006A4E] tabular-nums">
                #{String(l.order).padStart(2, '0')} · {COURSE_CATEGORY_LABELS[l.category]} · {COURSE_LEVEL_LABELS[l.level]}
              </p>
              <h3 className="text-base font-bold text-[#0D211B] mt-1">{l.titleBn}</h3>
              <p className="text-xs text-[#4A6058] mt-0.5">{l.titleEn}</p>
              <p className="text-sm text-[#4A6058] mt-2 line-clamp-2">{l.summary}</p>
            </div>
            {hasCloudCourses && (
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E6EEEA]">
                <button
                  type="button"
                  onClick={() => openEdit(l)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#B45309] bg-[#FEF8DC] hover:bg-[#FDE68A] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  সম্পাদনা
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(l.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#D92626] bg-[#FEECEB] hover:bg-[#FECACA] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  মুছুন
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl border border-[#D7E2DD] max-w-2xl w-full p-6 my-8 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E6EEEA] pb-3">
              <h3 className="text-lg font-bold text-[#0D211B]">
                {editing ? 'কোর্স লেসন সম্পাদনা' : 'নতুন কোর্স লেসন যোগ করুন'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-[#F0F5F2] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="শিরোনাম (বাংলা) *"
                  value={titleBn}
                  onChange={(e) => setTitleBn(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Title (English) *"
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as CourseCategory)}
                  className="px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                >
                  {(Object.keys(COURSE_CATEGORY_LABELS) as CourseCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {COURSE_CATEGORY_LABELS[k]}
                    </option>
                  ))}
                </select>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as CourseLevel)}
                  className="px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                >
                  {(Object.keys(COURSE_LEVEL_LABELS) as CourseLevel[]).map((k) => (
                    <option key={k} value={k}>
                      {COURSE_LEVEL_LABELS[k]}
                    </option>
                  ))}
                </select>
                <select
                  value={componentKey}
                  onChange={(e) => setComponentKey(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                >
                  {MOTHERBOARD_COMPONENTS.map((c) => (
                    <option key={c.key} value={c.key}>
                      বোর্ড অংশ: {c.shortLabel} — {c.nameBn}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="ক্রম"
                    value={order}
                    onChange={(e) => setOrder(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm font-mono"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder="মিনিট"
                    value={durationMin}
                    onChange={(e) => setDurationMin(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm font-mono"
                  />
                </div>
              </div>

              <input
                type="text"
                required
                placeholder="সংক্ষিপ্ত সারাংশ (Summary) *"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
              />
              <textarea
                rows={3}
                required
                placeholder="বিস্তারিত ব্যাখ্যা (Explanation) *"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <textarea
                  rows={3}
                  required
                  placeholder="সমস্যার লক্ষণ (প্রতি লাইনে একটি) *"
                  value={symptomsText}
                  onChange={(e) => setSymptomsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                />
                <textarea
                  rows={3}
                  required
                  placeholder="চেক করার ধাপ (প্রতি লাইনে একটি) *"
                  value={stepsText}
                  onChange={(e) => setStepsText(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                />
              </div>
              <input
                type="text"
                required
                placeholder="সতর্কতা (Safety Tip) *"
                value={safetyTip}
                onChange={(e) => setSafetyTip(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
              />
              <input
                type="text"
                required
                placeholder="কুইজ প্রশ্ন *"
                value={quizQuestion}
                onChange={(e) => setQuizQuestion(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <textarea
                  rows={3}
                  required
                  placeholder="কুইজ অপশন (প্রতি লাইনে একটি)"
                  value={quizOptionsText}
                  onChange={(e) => setQuizOptionsText(e.target.value)}
                  className="sm:col-span-2 w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm"
                />
                <div>
                  <label className="block text-xs font-semibold text-[#4A6058] mb-1">
                    সঠিক উত্তর (0 থেকে শুরু)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    value={quizAnswerIndex}
                    onChange={(e) => setQuizAnswerIndex(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#D7E2DD] text-sm font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E6EEEA]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D7E2DD] text-sm font-semibold text-[#4A6058] cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#006A4E] text-white text-sm font-semibold hover:bg-[#004F3A] cursor-pointer"
                >
                  {saving ? 'সেভ হচ্ছে...' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
