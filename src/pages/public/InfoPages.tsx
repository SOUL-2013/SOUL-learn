import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronDown, ChevronUp, Shield, Sparkles } from 'lucide-react';
import { PageHeader } from '../../components/ui/StateViews';
import { useToast } from '../../context/ToastContext';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        kicker="SOUL · Soumadip Orbit Universal Labs"
        title="About SOUL Learn"
        description="Building calm, rigorous, accessible digital education infrastructure for Classes 1–12 across India."
      />
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Our Mission</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            SOUL Learn unifies curriculum learning, self-study productivity, conceptual AI guidance, and safe teacher-parent collaboration under one distraction-free roof. We prioritize West Bengal Board (WBBSE), CBSE, and ICSE students with multilingual clarity in English, Bengali, and Hindi.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Planned Future Modules</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Our modular codebase is architected to add SOUL Live Classes, Offline PWA study packs, isolated Python/C execution sandboxes, interactive science virtual labs, and digital certificates without disrupting core student workflows.
          </p>
        </div>
      </div>
    </div>
  );
}

export function FeaturesPage() {
  const modules = [
    { name: 'Academic Learning System', detail: 'Board → Class → Subject → Chapter → Topic → Lesson hierarchy with EN/BN toggle and practice checks.' },
    { name: 'SOUL AI Tutor', detail: 'Server-side Gemini tutoring with Socratic math & science explanations in English, Bengali, and Hindi.' },
    { name: 'SOUL Exam Centre', detail: 'Timed tests with question navigator, review flags, automatic objective scoring, and descriptive teacher evaluation.' },
    { name: 'SOUL Coding Lab', detail: 'Sandboxed HTML/CSS/JS live preview editor with saved projects and beginner challenges.' },
    { name: '8 Study Tools', detail: 'Smart Notes, Flashcards, Study Planner, Timetable, Formula Book, Scientific Calculator, Dictionary, and Bookmarks.' },
    { name: 'Portals & Moderation', detail: 'Dedicated role-protected portals for Teachers, Parents/Guardians, and Administrators with audit logs.' },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        kicker="Platform Capabilities"
        title="Everything Inside SOUL Learn"
        description="Interconnected educational modules engineered for speed, low-bandwidth resilience, and student safety."
        actions={
          <Link
            to="/register"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Get Started
          </Link>
        }
      />
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {modules.map((m, idx) => (
          <div
            key={m.name}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400">
              0{idx + 1}.
            </p>
            <h2 className="mt-2 text-base font-bold text-slate-900 dark:text-white">{m.name}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{m.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('School Partnership');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.includes('@') || message.trim().length < 10) {
      showToast('Please check your details', 'error', 'Enter your name, a valid email, and a message of at least 10 characters.');
      return;
    }
    setSubmitted(true);
    showToast('Inquiry recorded', 'success', 'Thank you for contacting Soumadip Orbit Universal Labs.');
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        kicker="Contact SOUL"
        title="Get in Touch"
        description="Reach out for school onboarding, parent questions, or educator support."
      />
      {submitted ? (
        <div className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-8 dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <div className="flex items-center gap-3 text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-6 w-6" />
            <h2 className="text-lg font-bold">Message Received</h2>
          </div>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
            Thank you, {name}. Your inquiry regarding <strong>{topic}</strong> has been logged for review by Soumadip Orbit Universal Labs.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setMessage('');
            }}
            className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white dark:bg-blue-600"
          >
            Send Another Message
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>
          <div>
            <label htmlFor="contact-topic" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Inquiry Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              <option>School Partnership</option>
              <option>Student & Parent Support</option>
              <option>Teacher Verification</option>
              <option>Privacy & DPDP Request</option>
            </select>
          </div>
          <div>
            <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Submit Inquiry
          </button>
        </form>
      )}
    </div>
  );
}

export function HelpPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const faqs = [
    {
      q: 'Which Indian school boards and classes are supported?',
      a: 'SOUL Learn supports Classes 1 to 12 across WBBSE (West Bengal Board), CBSE, and ICSE with bilingual English, Bengali, and Hindi support.',
    },
    {
      q: 'How do teacher accounts get approved?',
      a: 'When registering as a Teacher, your account enters pending_approval status until a platform administrator verifies your credentials in the Admin Teacher Approval queue.',
    },
    {
      q: 'How does SOUL AI Tutor keep learning safe and honest?',
      a: 'All Gemini requests run exclusively on the backend server via /api/ai/tutor with age-appropriate Socratic instructions that guide understanding instead of leaking test answers.',
    },
    {
      q: 'How do I deploy SOUL Learn on Vercel?',
      a: 'Connect your GitHub repository to Vercel, set GEMINI_API_KEY in Vercel Environment Variables, and deploy—vercel.json routes /api/* serverless functions and SPA routes automatically.',
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        kicker="Help Centre"
        title="Frequently Asked Questions"
        description="Quick answers for students, parents, teachers, and school administrators."
      />
      <div className="mt-8 space-y-3">
        {faqs.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div
              key={item.q}
              className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIdx(open ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 dark:text-white"
              >
                <span>{item.q}</span>
                {open ? <ChevronUp className="h-4 w-4 shrink-0" /> : <ChevronDown className="h-4 w-4 shrink-0" />}
              </button>
              {open && (
                <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        kicker="Trust & Compliance"
        title="Privacy Policy & Minor Protection"
        description="Aligned with Indian Digital Personal Data Protection (DPDP) principles for school-age learners."
      />
      <div className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
          <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          Data Minimization & Zero Advertising
        </div>
        <p>
          SOUL Learn collects only academic onboarding details necessary to personalize lessons (name, class, board, preferred language, and optional school name). Student data is never sold, shared with advertisers, or used for commercial profiling.
        </p>
        <p>
          <strong>Guardian Consent & Access:</strong> Minors may link a verified parent or guardian email. Parents can inspect academic progress, exam results, and assignments only for explicitly linked student accounts.
        </p>
        <p>
          <strong>Security Isolation:</strong> Firestore Security Rules isolate user profiles, personal notes, flashcards, and submissions so other students cannot read private records.
        </p>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <PageHeader
        kicker="Platform Governance"
        title="Terms of Service"
        description="Academic honesty, community conduct, and responsible platform usage guidelines."
      />
      <div className="mt-8 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
        <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
          <Sparkles className="h-5 w-5 text-violet-600 dark:text-violet-400" />
          Academic Integrity & Sample Material Notice
        </div>
        <p>
          Students agree to complete examinations honestly without attempting to bypass timers or share live test keys. Sample lessons included in SOUL Learn are original demonstration materials created for platform illustration and are not official board textbooks.
        </p>
        <p>
          Community posts must remain respectful, educational, and free of personal phone numbers, home addresses, or external contact links.
        </p>
      </div>
    </div>
  );
}
