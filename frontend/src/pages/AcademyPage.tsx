import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  FileCheck2,
  GraduationCap,
  Laptop,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import {
  CertificateRecord,
  submitEnquiry,
  verifyCertificate,
} from '../utils/api';
import { SignalPowerTransfer } from '../sections/SignalPowerTransfer';

type EnquiryType = 'college' | 'student';

const COURSE_OPTIONS = [
  'Full-Stack Web Development (React, TypeScript, Node.js)',
  'Mobile App Development (Android, iOS & Flutter)',
  'Applied AI & Machine Learning',
  'UI/UX Product Design',
  'Python & Backend Engineering',
];

export const AcademyPage: React.FC = () => {
  const [enquiryType, setEnquiryType] = useState<EnquiryType>('college');

  // College Form State (Complete College / TPO Details)
  const [collegeName, setCollegeName] = useState('');
  const [collegeCity, setCollegeCity] = useState('');
  const [tpoName, setTpoName] = useState('');
  const [tpoDesignation, setTpoDesignation] = useState('Training & Placement Officer (TPO)');
  const [collegeContact, setCollegeContact] = useState('');
  const [collegeProgram, setCollegeProgram] = useState('Campus Placement Training');
  const [batchSize, setBatchSize] = useState('60–120 Students');
  const [preferredSchedule, setPreferredSchedule] = useState('');
  const [collegeNotes, setCollegeNotes] = useState('');

  // Student Form State (Includes extra Course / Domain Track field)
  const [studentName, setStudentName] = useState('');
  const [studentCollege, setStudentCollege] = useState('');
  const [studentContact, setStudentContact] = useState('');
  const [studentProgram, setStudentProgram] = useState('Work-From-Home Internship');
  const [selectedCourse, setSelectedCourse] = useState(COURSE_OPTIONS[0]);
  const [studentNotes, setStudentNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Certificate Verification State
  const [verifyInput, setVerifyInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{
    checked: boolean;
    valid: boolean;
    status?: 'active' | 'revoked';
    certificate?: CertificateRecord;
  } | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const jumpToEnquiry = (type: EnquiryType, program: string, course?: string) => {
    setEnquiryType(type);
    if (type === 'college') {
      setCollegeProgram(program);
    } else {
      setStudentProgram(program);
      if (course) setSelectedCourse(course);
    }
    setSubmittedId(null);
    setErrorMsg(null);
    const el = document.getElementById('academy-enquiry');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const buildWhatsAppBody = () => {
    if (enquiryType === 'college') {
      return `Hello INMY Academy,\n\nCollege Enquiry:\n- College: ${collegeName || 'N/A'} (${collegeCity || 'N/A'})\n- Coordinator: ${tpoName || 'N/A'} (${tpoDesignation})\n- Contact: ${collegeContact || 'N/A'}\n- Program: ${collegeProgram}\n- Batch Size: ${batchSize}\n- Preferred Schedule: ${preferredSchedule || 'Flexible'}\n- Notes: ${collegeNotes || 'None'}`;
    }
    return `Hello INMY Academy,\n\nStudent Enquiry:\n- Name: ${studentName || 'N/A'}\n- College & Year: ${studentCollege || 'N/A'}\n- Contact: ${studentContact || 'N/A'}\n- Track: ${studentProgram}\n- Selected Course / Domain: ${selectedCourse}\n- Notes: ${studentNotes || 'None'}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    setSubmittedId(null);

    try {
      const res = await submitEnquiry(
        enquiryType === 'college'
          ? {
              source: 'academy-college',
              category: collegeProgram,
              audience: 'college',
              name: tpoName,
              organization: collegeName,
              designation: tpoDesignation,
              city: collegeCity,
              contact: collegeContact,
              program: collegeProgram,
              batchSize,
              preferredSchedule,
              message: collegeNotes,
            }
          : {
              source: 'academy-student',
              category: studentProgram,
              audience: 'student',
              name: studentName,
              organization: studentCollege,
              contact: studentContact,
              program: studentProgram,
              courseSelected: selectedCourse,
              message: studentNotes,
            }
      );

      setSubmittedId(res.enquiry?.id || 'SAVED');
      if (enquiryType === 'college') {
        setCollegeName('');
        setCollegeCity('');
        setTpoName('');
        setCollegeContact('');
        setPreferredSchedule('');
        setCollegeNotes('');
      } else {
        setStudentName('');
        setStudentCollege('');
        setStudentContact('');
        setStudentNotes('');
      }
    } catch {
      setErrorMsg(
        'Could not reach the backend server right now. You can use WhatsApp Instant Enquiry below or try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppEnquiry = () => {
    const body = buildWhatsAppBody();
    window.open(
      `${COMPANY_INFO.contact.whatsappHref}?text=${encodeURIComponent(body)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleVerifyCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyInput.trim()) return;
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await verifyCertificate(verifyInput);
      setVerifyResult({ checked: true, ...res });
    } catch {
      setVerifyResult({ checked: true, valid: false });
    } finally {
      setVerifying(false);
    }
  };

  return (
    <main className="bg-white text-[#0B0B0D]">
      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#E9E9EC] bg-[#F7F7F9] py-20 sm:py-28">
        <div
          className="pointer-events-none absolute inset-0 opacity-65"
          style={{
            backgroundSize: '56px 56px',
            backgroundImage:
              'linear-gradient(to right, rgba(156,47,241,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(156,47,241,0.05) 1px, transparent 1px)',
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E9E9EC] bg-white px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#352673] mb-5">
            <GraduationCap className="w-3.5 h-3.5 text-[#9C2FF1]" />
            <span>INMY Academy · Colleges &amp; Students</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.3rem] font-extrabold tracking-tight leading-[1.12]">
            <span className="block text-[#0B0B0D]">
              Placement Training, WFH Internships
            </span>
            <span className="block text-[#9A9BA1] font-semibold mt-1">
              &amp; Industry-Ready Courses
            </span>
          </h1>
          <p className="mt-6 text-base sm:text-lg text-[#6B6870] max-w-2xl mx-auto leading-relaxed">
            INMY partners with colleges to train students on-campus for placements, offers structured Work-From-Home (WFH) internships for both institutions and direct student applicants, and runs hands-on engineering courses.
          </p>
        </div>
      </section>

      {/* Skills, AI, Innovation & Power Signal Convergence Animation */}
      <SignalPowerTransfer />

      {/* 2. Three Core Academy Tracks */}
      <section className="py-16 sm:py-24 bg-white border-b border-[#E9E9EC]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6B6870]">
              Programs &amp; Tracks
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
              <span className="text-[#0B0B0D]">Built for </span>
              <span className="text-[#9A9BA1] font-semibold">
                Colleges &amp; Aspiring Engineers
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Track 1: Campus Placement Training */}
            <div className="rounded-3xl border border-[#E9E9EC] bg-[#F7F7F9] p-7 flex flex-col justify-between hover:border-[#9C2FF1]/40 transition-colors">
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="w-11 h-11 rounded-2xl bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <span className="rounded-full bg-white border border-[#E9E9EC] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#352673]">
                    College Enquiry
                  </span>
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#0B0B0D]">
                  Campus Placement Training
                </h3>
                <p className="mt-2.5 text-sm text-[#6B6870] leading-relaxed">
                  Our engineering team visits your college campus to train students directly and make them placement-ready.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-[#6B6870]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#9C2FF1] shrink-0" />
                    <span>DSA, Problem Solving &amp; Technical Aptitude</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#9C2FF1] shrink-0" />
                    <span>Real-World Project Building &amp; GitHub Portfolio</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#9C2FF1] shrink-0" />
                    <span>Mock Technical &amp; HR Interviews</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => jumpToEnquiry('college', 'Campus Placement Training')}
                className="mt-7 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-xs font-semibold px-5 py-3 transition-colors"
              >
                <span>Enquire as a College</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Track 2: Work-From-Home Internships */}
            <div className="rounded-3xl border border-[#9C2FF1]/35 bg-white p-7 flex flex-col justify-between shadow-[0_14px_38px_rgba(156,47,241,0.08)]">
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="w-11 h-11 rounded-2xl bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center">
                    <Laptop className="w-5 h-5" />
                  </div>
                  <span className="rounded-full bg-[#F3E6FC] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#352673]">
                    Colleges &amp; Students
                  </span>
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#0B0B0D]">
                  Work-From-Home Internships
                </h3>
                <p className="mt-2.5 text-sm text-[#6B6870] leading-relaxed">
                  Remote, mentored engineering &amp; AI internships. Colleges can partner for student batches, and students can apply directly.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-[#6B6870]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#9C2FF1] shrink-0" />
                    <span>100% Work-From-Home (Remote Sprints)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#9C2FF1] shrink-0" />
                    <span>Live Product Tasks &amp; Code Reviews</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#9C2FF1] shrink-0" />
                    <span>Verified Internship Completion Certificate</span>
                  </li>
                </ul>
              </div>

              <div className="mt-7 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => jumpToEnquiry('college', 'College WFH Internship MoU')}
                  className="inline-flex items-center justify-center gap-1 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] hover:border-[#9C2FF1] hover:bg-[#F5EEFF] text-[#0B0B0D] text-[11px] font-semibold px-3 py-2.5 transition-colors"
                >
                  <span>College MoU</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    jumpToEnquiry('student', 'Work-From-Home Internship', COURSE_OPTIONS[0])
                  }
                  className="inline-flex items-center justify-center gap-1 rounded-full bg-[#9C2FF1] hover:bg-[#352673] text-white text-[11px] font-semibold px-3 py-2.5 transition-colors"
                >
                  <span>Student Apply</span>
                </button>
              </div>
            </div>

            {/* Track 3: Industry-Ready Courses */}
            <div className="rounded-3xl border border-[#E9E9EC] bg-[#F7F7F9] p-7 flex flex-col justify-between hover:border-[#9C2FF1]/40 transition-colors">
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <div className="w-11 h-11 rounded-2xl bg-[#F3E6FC] text-[#9C2FF1] flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <span className="rounded-full bg-white border border-[#E9E9EC] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#352673]">
                    Student Enquiry
                  </span>
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#0B0B0D]">
                  Industry-Ready Courses
                </h3>
                <p className="mt-2.5 text-sm text-[#6B6870] leading-relaxed">
                  Learn practical software, mobile, AI, and UI/UX engineering directly with INMY mentors from scratch.
                </p>
                <ul className="mt-4 space-y-2 text-xs text-[#6B6870]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#9C2FF1] shrink-0" />
                    <span>Full-Stack Web (React, TypeScript, Node)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#9C2FF1] shrink-0" />
                    <span>Mobile App Dev (Android, iOS &amp; Flutter)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#9C2FF1] shrink-0" />
                    <span>Applied AI, Machine Learning &amp; UI/UX</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() =>
                  jumpToEnquiry('student', 'Course Enrollment', COURSE_OPTIONS[0])
                }
                className="mt-7 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-xs font-semibold px-5 py-3 transition-colors"
              >
                <span>Enquire for Courses</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Dual-Track Enquiry Form (Colleges vs Students) */}
      <section id="academy-enquiry" className="py-16 sm:py-24 bg-[#F7F7F9]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#6B6870]">
              Direct Enquiry
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B0B0D]">
              Connect with INMY Academy
            </h2>
          </div>

          {/* Role Selector Tabs */}
          <div className="grid grid-cols-2 gap-3 p-1.5 rounded-2xl bg-white border border-[#E9E9EC] mb-6">
            <button
              type="button"
              onClick={() => {
                setEnquiryType('college');
                setSubmittedId(null);
                setErrorMsg(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs sm:text-sm font-bold transition-all ${
                enquiryType === 'college'
                  ? 'bg-[#0B0B0D] text-white shadow-sm'
                  : 'text-[#6B6870] hover:text-[#0B0B0D]'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>College / TPO Enquiry</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEnquiryType('student');
                setSubmittedId(null);
                setErrorMsg(null);
              }}
              className={`flex items-center justify-center gap-2 rounded-xl py-3 text-xs sm:text-sm font-bold transition-all ${
                enquiryType === 'student'
                  ? 'bg-[#9C2FF1] text-white shadow-sm'
                  : 'text-[#6B6870] hover:text-[#0B0B0D]'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Student Apply / Course</span>
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-[#E9E9EC] bg-white p-6 sm:p-8 shadow-sm space-y-4"
          >
            {enquiryType === 'college' ? (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                      College / Institution Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      placeholder="e.g. PSG / Kongu Engineering College"
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                      City / District *
                    </label>
                    <input
                      type="text"
                      required
                      value={collegeCity}
                      onChange={(e) => setCollegeCity(e.target.value)}
                      placeholder="e.g. Coimbatore / Chennai / Tiruppur"
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                      Coordinator / Placement Officer Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={tpoName}
                      onChange={(e) => setTpoName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                      Designation
                    </label>
                    <select
                      value={tpoDesignation}
                      onChange={(e) => setTpoDesignation(e.target.value)}
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                    >
                      <option>Training &amp; Placement Officer (TPO)</option>
                      <option>Head of Department (HOD)</option>
                      <option>Principal / Dean</option>
                      <option>Faculty Coordinator</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                      Program Required
                    </label>
                    <select
                      value={collegeProgram}
                      onChange={(e) => setCollegeProgram(e.target.value)}
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                    >
                      <option>Campus Placement Training</option>
                      <option>College WFH Internship MoU</option>
                      <option>Placement Training + WFH Internship</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                      Expected Batch Size
                    </label>
                    <select
                      value={batchSize}
                      onChange={(e) => setBatchSize(e.target.value)}
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                    >
                      <option>30–60 Students</option>
                      <option>60–120 Students</option>
                      <option>120+ Students</option>
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                      Phone Number or Official Email *
                    </label>
                    <input
                      type="text"
                      required
                      value={collegeContact}
                      onChange={(e) => setCollegeContact(e.target.value)}
                      placeholder="+91 ... / placement@college.edu"
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                      Preferred Month / Schedule
                    </label>
                    <input
                      type="text"
                      value={preferredSchedule}
                      onChange={(e) => setPreferredSchedule(e.target.value)}
                      placeholder="e.g. January 2027 / 2-Week Bootcamp"
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                    Additional Requirements / Syllabus Focus
                  </label>
                  <textarea
                    rows={2}
                    value={collegeNotes}
                    onChange={(e) => setCollegeNotes(e.target.value)}
                    placeholder="Optional notes about department, year, or training topics..."
                    className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                      Student Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                      College &amp; Year / Department *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentCollege}
                      onChange={(e) => setStudentCollege(e.target.value)}
                      placeholder="e.g. 3rd Year CSE"
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                      Application Track
                    </label>
                    <select
                      value={studentProgram}
                      onChange={(e) => setStudentProgram(e.target.value)}
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                    >
                      <option>Work-From-Home Internship</option>
                      <option>Course Enrollment</option>
                      <option>Course + WFH Internship</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                      Course / Tech Stack Track *
                    </label>
                    <select
                      value={selectedCourse}
                      onChange={(e) => setSelectedCourse(e.target.value)}
                      className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                    >
                      {COURSE_OPTIONS.map((course) => (
                        <option key={course} value={course}>
                          {course}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                    Phone / WhatsApp or Email *
                  </label>
                  <input
                    type="text"
                    required
                    value={studentContact}
                    onChange={(e) => setStudentContact(e.target.value)}
                    placeholder="+91 ... / you@email.com"
                    className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B0B0D] mb-1.5">
                    Current Skills / Questions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={studentNotes}
                    onChange={(e) => setStudentNotes(e.target.value)}
                    placeholder="Tell us what you want to learn or build..."
                    className="w-full rounded-xl border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#9C2FF1]"
                  />
                </div>
              </>
            )}

            {submittedId && (
              <div className="rounded-xl bg-[#F3E6FC] border border-[#9C2FF1]/30 text-[#352673] px-4 py-3 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#9C2FF1] shrink-0" />
                <span>
                  Enquiry submitted successfully! Reference ID: <strong>{submittedId}</strong>. Our team will contact you shortly.
                </span>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold px-6 py-3 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Submitting...' : 'Submit Enquiry'}</span>
              </button>
              <button
                type="button"
                onClick={handleWhatsAppEnquiry}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-[#9C2FF1]/40 bg-[#F5EEFF] hover:bg-[#9C2FF1] text-[#352673] hover:text-white text-xs sm:text-sm font-semibold px-6 py-3 transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Instant Enquiry</span>
              </button>
            </div>
          </form>

          {/* SAMPLE SPECIMEN MoU / CERTIFICATE PREVIEW (No Personal Details, No Print) */}
          <div className="mt-10">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#352673]">
                {enquiryType === 'college' ? (
                  <FileCheck2 className="w-4 h-4 text-[#9C2FF1]" />
                ) : (
                  <Award className="w-4 h-4 text-[#9C2FF1]" />
                )}
                <span>
                  {enquiryType === 'college'
                    ? `Sample MoU Format · ${collegeProgram}`
                    : `Sample Certificate Format · ${studentProgram}`}
                </span>
              </div>
              <span className="rounded-full bg-[#F3E6FC] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#352673]">
                Sample Specimen
              </span>
            </div>

            {enquiryType === 'college' ? (
              /* Generic Sample College MoU Format */
              <div className="select-none rounded-3xl border-2 border-dashed border-[#9C2FF1]/40 bg-white p-6 sm:p-10 shadow-sm relative overflow-hidden">
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.045]">
                  <span className="font-display text-5xl sm:text-6xl font-black tracking-widest -rotate-12 text-[#0B0B0D]">
                    SAMPLE SPECIMEN
                  </span>
                </div>

                <div className="relative z-10 flex items-start justify-between gap-4 border-b border-[#E9E9EC] pb-5">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9C2FF1]">
                      INMY Solutions · Institutional Partnership
                    </div>
                    <h3 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#0B0B0D]">
                      MEMORANDUM OF UNDERSTANDING (MoU)
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[10px] font-bold uppercase text-[#9A9BA1]">MoU ID</div>
                    <div className="text-xs font-extrabold text-[#352673]">
                      INMY-MOU-YYYY-XXXX
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-5 space-y-3 text-xs sm:text-sm text-[#6B6870] leading-relaxed">
                  <p>
                    Sample institutional agreement format between{' '}
                    <strong className="text-[#0B0B0D]">INMY Academy (INMY Solutions)</strong> and{' '}
                    <strong className="text-[#9C2FF1]">[Partner College / Institution Name]</strong>.
                  </p>
                  <div className="grid sm:grid-cols-2 gap-3 rounded-2xl bg-[#F7F7F9] border border-[#E9E9EC] p-4 text-xs">
                    <div>
                      <span className="text-[#9A9BA1]">Selected Program Format:</span>
                      <div className="font-bold text-[#0B0B0D] mt-0.5">{collegeProgram}</div>
                    </div>
                    <div>
                      <span className="text-[#9A9BA1]">Batch Capacity:</span>
                      <div className="font-bold text-[#0B0B0D] mt-0.5">[Batch Size]</div>
                    </div>
                    <div>
                      <span className="text-[#9A9BA1]">Authorized Representative:</span>
                      <div className="font-bold text-[#0B0B0D] mt-0.5">[TPO / HOD Name]</div>
                    </div>
                    <div>
                      <span className="text-[#9A9BA1]">Verification Status:</span>
                      <div className="font-bold text-[#352673] mt-0.5">Issued Officially After Approval</div>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-7 pt-5 border-t border-[#E9E9EC] flex items-end justify-between gap-4">
                  <div>
                    <div className="font-display text-sm font-extrabold text-[#0B0B0D]">
                      {COMPANY_INFO.founder.name}
                    </div>
                    <div className="text-[11px] text-[#6B6870]">
                      {COMPANY_INFO.founder.designation} · INMY Academy
                    </div>
                  </div>
                  <div className="rounded-full border border-[#9C2FF1]/40 bg-[#F5EEFF] px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#352673]">
                    Specimen Preview Only
                  </div>
                </div>
              </div>
            ) : (
              /* Generic Sample Student Certificate Format */
              <div className="select-none rounded-3xl border-2 border-dashed border-[#9C2FF1]/40 bg-white p-6 sm:p-10 shadow-sm text-center relative overflow-hidden">
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.045]">
                  <span className="font-display text-5xl sm:text-6xl font-black tracking-widest -rotate-12 text-[#0B0B0D]">
                    SAMPLE SPECIMEN
                  </span>
                </div>

                <div className="relative z-10 inline-flex items-center gap-1.5 rounded-full bg-[#F3E6FC] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#352673]">
                  <Award className="w-3.5 h-3.5 text-[#9C2FF1]" />
                  <span>INMY Academy · Official Certificate Format</span>
                </div>

                <h3 className="relative z-10 mt-4 font-display text-2xl sm:text-3xl font-extrabold text-[#0B0B0D] tracking-tight">
                  {studentProgram.toUpperCase()}
                </h3>
                <p className="relative z-10 mt-2 text-xs text-[#6B6870]">
                  This certificate is proudly awarded to
                </p>

                <div className="relative z-10 mt-3 font-display text-2xl sm:text-3xl font-extrabold text-[#9C2FF1]">
                  [Recipient Full Name]
                </div>
                <div className="relative z-10 mt-1 text-xs font-semibold text-[#6B6870]">
                  [College / Institution &amp; Department]
                </div>

                <p className="relative z-10 mt-4 text-xs sm:text-sm text-[#6B6870] max-w-xl mx-auto leading-relaxed">
                  For successfully completing{' '}
                  <strong className="text-[#0B0B0D]">{selectedCourse}</strong> under{' '}
                  <strong className="text-[#352673]">INMY Academy</strong> mentorship &amp; real-world engineering evaluation.
                </p>

                <div className="relative z-10 mt-7 pt-5 border-t border-[#E9E9EC] flex flex-wrap items-end justify-between gap-4 text-left">
                  <div>
                    <div className="font-display text-sm font-extrabold text-[#0B0B0D]">
                      {COMPANY_INFO.founder.name}
                    </div>
                    <div className="text-[11px] text-[#6B6870]">
                      {COMPANY_INFO.founder.designation}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] font-bold uppercase text-[#9A9BA1]">
                      Certificate ID
                    </div>
                    <div className="text-xs font-extrabold text-[#352673]">
                      INMY-CERT-YYYY-XXXX
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* OFFICIAL CERTIFICATE ID VERIFICATION */}
          <div id="verify-certificate" className="mt-10 rounded-3xl border border-[#E9E9EC] bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-2.5 mb-2">
              <ShieldCheck className="w-5 h-5 text-[#9C2FF1]" />
              <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0B0B0D]">
                Verify Official Certificate ID
              </h3>
            </div>
            <p className="text-xs text-[#6B6870] mb-4">
              Employers, colleges, and students can verify any INMY Academy certificate using its unique Certificate Number (e.g. <code>INMY-CERT-2026-0001</code>).
            </p>

            <form onSubmit={handleVerifyCertificate} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                required
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
                placeholder="Enter Certificate ID (e.g. INMY-CERT-2026-0001)"
                className="flex-1 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] px-4 py-2.5 text-sm uppercase focus:outline-none focus:border-[#9C2FF1]"
              />
              <button
                type="submit"
                disabled={verifying}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white text-xs sm:text-sm font-semibold px-6 py-2.5 transition-colors"
              >
                <Search className="w-4 h-4" />
                <span>{verifying ? 'Verifying...' : 'Verify ID'}</span>
              </button>
            </form>

            {verifyResult?.checked && (
              <div className="mt-4">
                {verifyResult.certificate ? (
                  <div
                    className={`rounded-2xl border p-4 text-xs space-y-2 ${
                      verifyResult.valid
                        ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
                        : 'border-red-200 bg-red-50 text-red-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-extrabold text-sm">
                        {verifyResult.valid ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-600" />
                        )}
                        {verifyResult.valid
                          ? 'Verified Authentic INMY Certificate'
                          : 'Certificate Revoked'}
                      </span>
                      <span className="font-bold">{verifyResult.certificate.certNumber}</span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2 pt-1">
                      <div>
                        <span className="opacity-70">Recipient:</span>{' '}
                        <strong>{verifyResult.certificate.recipientName}</strong>
                      </div>
                      <div>
                        <span className="opacity-70">College / Org:</span>{' '}
                        <strong>{verifyResult.certificate.collegeOrOrg}</strong>
                      </div>
                      <div>
                        <span className="opacity-70">Program:</span>{' '}
                        <strong>{verifyResult.certificate.programType}</strong>
                      </div>
                      <div>
                        <span className="opacity-70">Course / Track:</span>{' '}
                        <strong>{verifyResult.certificate.courseOrTrack}</strong>
                      </div>
                      <div>
                        <span className="opacity-70">Issue Date:</span>{' '}
                        <strong>{verifyResult.certificate.issueDate}</strong>
                      </div>
                      {verifyResult.certificate.duration && (
                        <div>
                          <span className="opacity-70">Duration:</span>{' '}
                          <strong>{verifyResult.certificate.duration}</strong>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700 flex items-center gap-2">
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>No certificate found matching ID &ldquo;{verifyInput.toUpperCase()}&rdquo;.</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
};
