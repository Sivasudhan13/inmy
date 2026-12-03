import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, MicOff, Send, Sparkles, Volume2, X } from 'lucide-react';
import { COMPANY_INFO } from '../data/company';
import { useReducedMotion } from '../hooks/useReducedMotion';

type AssistantLang = 'en' | 'ta';
type Stage = 'choose_lang' | 'chat';

interface ChatMessage {
  id: string;
  sender: 'sheru' | 'user';
  text: string;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function speakText(text: string, lang: AssistantLang, phoneticFallback?: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();

    const voices = window.speechSynthesis.getVoices();
    const isMaleName = (name: string) =>
      /male|valluvar|ravi|prabhat|david|mark|george|daniel|alex|james|richard/i.test(
        name
      );
    const isFemaleName = (name: string) =>
      /female|zira|heera|hazel|susan|aria|jenny|neerja|kalpana|priya/i.test(
        name
      );

    const tamilVoice =
      voices.find(
        (v) => v.lang.toLowerCase().startsWith('ta') && isMaleName(v.name)
      ) || voices.find((v) => v.lang.toLowerCase().startsWith('ta'));

    const maleEnVoice =
      voices.find(
        (v) => v.lang.toLowerCase().includes('en-in') && isMaleName(v.name)
      ) ||
      voices.find((v) => isMaleName(v.name)) ||
      voices.find(
        (v) => v.lang.toLowerCase().startsWith('en') && !isFemaleName(v.name)
      ) ||
      voices.find((v) => !isFemaleName(v.name));

    let spokenText = text;
    const utterance = new SpeechSynthesisUtterance();

    if (lang === 'ta') {
      if (tamilVoice) {
        utterance.voice = tamilVoice;
        utterance.lang = tamilVoice.lang;
      } else {
        spokenText = phoneticFallback || text;
        if (maleEnVoice) {
          utterance.voice = maleEnVoice;
          utterance.lang = maleEnVoice.lang;
        } else {
          utterance.lang = 'en-IN';
        }
      }
    } else {
      if (maleEnVoice) {
        utterance.voice = maleEnVoice;
        utterance.lang = maleEnVoice.lang;
      } else {
        utterance.lang = 'en-IN';
      }
    }

    utterance.text = spokenText;
    utterance.rate = 0.9;
    utterance.pitch = 0.86;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis failures
  }
}

function buildInmyAnswer(
  rawQuery: string,
  lang: AssistantLang
): { text: string; phoneticTa?: string } {
  const q = rawQuery.toLowerCase();

  if (
    /service|develop|app|mobile|web|ui|ux|design|automation|பண்ணுவீங்க|சேவை|ஆப்|வெப்/.test(
      q
    )
  ) {
    return lang === 'ta'
      ? {
          text: 'INMY-ல் Mobile App Development (Android & iOS), Web Platforms, AI & Machine Learning, UI/UX Design, மற்றும் Software Automation ஆகிய சேவைகளை வழங்குகிறோம்.',
          phoneticTa:
            'INMY-yil Mobile App Development, Web Platforms, AI and Machine Learning, UI UX Design, matrum Software Automation sevaigalai vazhangugirom.',
        }
      : {
          text: 'At INMY, we build Android & iOS mobile apps, responsive web platforms, AI & ML systems, UI/UX designs, and custom software automation.',
        };
  }

  if (
    /founder|who|about|sivasuthan|sivasudhan|company|நிறுவனர்|சிவசுதன்|பற்றி|யாரு/.test(q)
  ) {
    return lang === 'ta'
      ? {
          text: `INMY ஒரு டெக்னாலஜி மற்றும் இன்னோவேஷன் நிறுவனம். இதன் நிறுவனர் ${COMPANY_INFO.founder.name}. தமிழ்நாட்டின் வாவிபாளையத்தில் இருந்து இயங்குகிறோம்.`,
          phoneticTa:
            'INMY oru technology matrum innovation niruvanam. Idhan niruvanar Sivasudhan E. Tamilnaattin Vavipalayatthil irundhu iyangugirom.',
        }
      : {
          text: `INMY is a technology & innovation company founded by ${COMPANY_INFO.founder.name}, based in Vavipalayam, Tamil Nadu, India.`,
        };
  }

  if (
    /ai|neuro|brain|bci|eeg|innovation|research|ஆராய்ச்சி|மூளை|ஏஐ/.test(q)
  ) {
    return lang === 'ta'
      ? {
          text: 'Innovation பிரிவில் Artificial Intelligence, Computer Vision, மற்றும் Neuroscience & Brain-Computer Interface (EEG) ஆராய்ச்சிகளைச் செய்கிறோம்.',
          phoneticTa:
            'Innovation pirivil Artificial Intelligence, Computer Vision, matrum Neuroscience and Brain Computer Interface aaraaychigalai seigirom.',
        }
      : {
          text: 'In our Innovation lab, we explore Applied AI, Computer Vision, Intelligent Assistants, and Neuroscience / Brain-Computer Interface (EEG) concepts.',
        };
  }

  if (
    /academy|placement|course|training|college|wfh|work from home|கோர்ஸ்|பிளேஸ்மெண்ட்|காலேஜ்|ட்ரைனிங்/.test(
      q
    )
  ) {
    return lang === 'ta'
      ? {
          text: 'INMY Academy பக்கத்தில் கல்லூரிகளுக்கான Campus Placement Training, Work-From-Home Internship (கல்லூரி & மாணவர்கள் இருவருக்கும்), மற்றும் மாணவர்களுக்கான Courses உள்ளன!',
          phoneticTa:
            'INMY Academy pakkatthil kalloorigalukkaana Campus Placement Training, Work From Home Internship, matrum maanavargalukkaana Courses ullana.',
        }
      : {
          text: 'On the INMY Academy page, colleges can enquire for Campus Placement Training & WFH Internship MoUs, and students can apply directly for Work-From-Home Internships and Courses!',
        };
  }

  if (
    /career|job|intern|hire|work with|வேலை|இன்டர்ன்|சேர/.test(q)
  ) {
    return lang === 'ta'
      ? {
          text: 'Careers பக்கத்தில் எங்கள் Engineering மற்றும் Research குழுவில் சேரலாம். மாணவர்களுக்கான Internship வாய்ப்புகளும் உள்ளன!',
          phoneticTa:
            'Careers pakkatthil engal Engineering matrum Research kuzhuvil seralaam. Maanavargalukkaana Internship vaaippugalum ullana.',
        }
      : {
          text: 'You can apply to join our Engineering & Research team on the Careers page — internships are also open for students and builders!',
        };
  }

  if (
    /contact|phone|call|email|location|address|map|whatsapp|தொடர்பு|போன்|மெயில்|முகவரி/.test(
      q
    )
  ) {
    return lang === 'ta'
      ? {
          text: `எங்களை ${COMPANY_INFO.contact.phoneDisplay} என்ற எண்ணிலோ அல்லது ${COMPANY_INFO.contact.email} என்ற மின்னஞ்சலிலோ தொடர்பு கொள்ளலாம். இடம்: வாவிபாளையம், தமிழ்நாடு.`,
          phoneticTa:
            'Engalai 8 1 4 4 3 3 7 5 4 4 endra ennilum, alladhu sivasudhanofficial at gmail dot com endra email-ilum thodarbu kollalaam.',
        }
      : {
          text: `You can reach INMY at ${COMPANY_INFO.contact.phoneDisplay}, email ${COMPANY_INFO.contact.email}, or visit us in ${COMPANY_INFO.contact.locationShort}`,
        };
  }

  if (
    /work|project|portfolio|zomato|swiggy|industry|industries|ப்ராஜெக்ட்|வேலைகள்/.test(
      q
    )
  ) {
    return lang === 'ta'
      ? {
          text: 'Our Work மற்றும் Industries பக்கங்களில் Mobile Ecosystems, Food Delivery & AI App Architectures, மற்றும் Enterprise Platforms-ஐப் பார்க்கலாம்.',
          phoneticTa:
            'Our Work matrum Industries pakkangalil Mobile Ecosystems, Food Delivery matrum AI App Architectures-ai paarkkalaam.',
        }
      : {
          text: 'Our Work & Industries pages showcase our mobile app ecosystems, food-delivery & AI architectures, and scalable digital platforms.',
        };
  }

  if (/price|cost|quote|budget|கட்டணம்|விலை/.test(q)) {
    return lang === 'ta'
      ? {
          text: 'ஒவ்வொரு ப்ராஜெக்டின் தேவைக்கு ஏற்ப கட்டணம் நிர்ணயிக்கப்படும். Contact பக்கம் அல்லது WhatsApp மூலம் இலவச ஆலோசனை பெறலாம்.',
          phoneticTa:
            'Ovvoru project-in thevaikku erpa kattanam nirnayikkappadum. Contact pakkam alladhu WhatsApp moolam ilavasa aalosanai peralaam.',
        }
      : {
          text: 'Pricing is tailored to your project scope. Reach out via the Contact page or WhatsApp (+91 81443 37544) for a free consultation and quote.',
        };
  }

  return lang === 'ta'
    ? {
        text: 'INMY ஒரு AI, Mobile App, Web Platform மற்றும் Neuroscience ஆராய்ச்சி நிறுவனம். Services, Our Work, Careers அல்லது Contact பற்றி என்னிடம் கேட்கலாம்!',
        phoneticTa:
          'INMY oru AI, Mobile App, Web Platform matrum Neuroscience aaraaychi niruvanam. Services, Our Work, Careers alladhu Contact patri ennidam ketkalaam.',
      }
    : {
        text: "INMY builds mobile apps, web platforms, AI systems, and explores neuroscience. Ask me about our Services, Founder, Projects, Careers, or Contact details!",
      };
}

const SheruLionIcon: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg viewBox="0 0 64 64" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* White Coat / Suit Shoulders */}
    <path
      d="M11 61 C12 46, 22 43, 32 43 C42 43, 52 46, 53 61 Z"
      fill="#FFFFFF"
      stroke="#D6D6DA"
      strokeWidth="1.6"
    />
    {/* Coat Lapels & Purple Tie */}
    <path d="M24 44 L32 56 L40 44" fill="#F4F4F6" stroke="#0B0B0D" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M30 46 L34 46 L33.5 57 L32 59 L30.5 57 Z" fill="#9C2FF1" />

    {/* Lion Ears */}
    <circle cx="19" cy="18" r="5" fill="#FFFFFF" stroke="#D6D6DA" strokeWidth="1.5" />
    <circle cx="45" cy="18" r="5" fill="#FFFFFF" stroke="#D6D6DA" strokeWidth="1.5" />

    {/* Big Fluffy White Lion Mane (Lots of Hair!) */}
    <path
      d="M32 6 C36 6 39 9 42 8 C46 7 49 11 50 15 C54 17 55 21 53 25 C56 29 55 34 51 37 C52 41 48 45 44 45 C40 48 36 47 32 48 C28 47 24 48 20 45 C16 45 12 41 13 37 C9 34 8 29 11 25 C9 21 10 17 14 15 C15 11 18 7 22 8 C25 9 28 6 32 6 Z"
      fill="#FFFFFF"
      stroke="#D6D6DA"
      strokeWidth="1.6"
      strokeLinejoin="round"
    />

    {/* White Lion Face */}
    <circle cx="32" cy="28" r="12.5" fill="#F7F7F9" stroke="#D6D6DA" strokeWidth="1.4" />

    {/* Eyes */}
    <circle cx="27.5" cy="25.5" r="1.8" fill="#0B0B0D" />
    <circle cx="36.5" cy="25.5" r="1.8" fill="#0B0B0D" />
    <circle cx="28" cy="25" r="0.6" fill="#FFFFFF" />
    <circle cx="37" cy="25" r="0.6" fill="#FFFFFF" />

    {/* Lion Nose & Friendly Smile */}
    <path d="M29.5 30 H34.5 L32 33 Z" fill="#0B0B0D" />
    <path d="M32 33 V35.5 M28.5 35.5 Q32 38 35.5 35.5" stroke="#0B0B0D" strokeWidth="1.5" strokeLinecap="round" />

    {/* Subtle Whiskers */}
    <path d="M22 31 H26 M22 33.5 H26 M38 31 H42 M38 33.5 H42" stroke="#9A9BA1" strokeWidth="1.1" strokeLinecap="round" />
  </svg>
);

export const SheruVoiceAssistant: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [stage, setStage] = useState<Stage>('choose_lang');
  const [lang, setLang] = useState<AssistantLang>('en');
  const [isListening, setIsListening] = useState(false);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const speechSupported = Boolean(getSpeechRecognitionCtor());

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
  }, []);

  const handleLanguageSelect = useCallback((chosen: AssistantLang) => {
    setLang(chosen);
    setStage('chat');
    const welcome =
      chosen === 'ta'
        ? {
            text: 'வணக்கம்! நான் ஷேரு. INMY அப்ளிகேஷன் மற்றும் சேவைகள் பற்றி என்ன வேணாலும் கேளுங்கள்!',
            phoneticTa:
              'Vanakkam! Naan Sheru. INMY application matrum sevaigal patri enna venaalum kelungal!',
          }
        : {
            text: "Great! I'm Sheru. Ask me anything about INMY's apps, services, AI research, careers, or contact info!",
          };

    setMessages((prev) => [
      ...prev,
      {
        id: `user-lang-${Date.now()}`,
        sender: 'user',
        text: chosen === 'ta' ? 'தமிழ் (Tamil)' : 'English',
      },
      {
        id: `sheru-welcome-${Date.now()}`,
        sender: 'sheru',
        text: welcome.text,
      },
    ]);
    speakText(welcome.text, chosen, welcome.phoneticTa);
  }, []);

  const handleUserQuestion = useCallback(
    (raw: string, activeLang: AssistantLang) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      // If still in language selection stage, detect Tamil vs English from speech
      if (stage === 'choose_lang') {
        if (/tamil|தமிழ்|thamizh|tamizh/i.test(trimmed)) {
          handleLanguageSelect('ta');
          return;
        }
        if (/english|ஆங்கிலம்|inglish/i.test(trimmed)) {
          handleLanguageSelect('en');
          return;
        }
      }

      const answer = buildInmyAnswer(trimmed, activeLang);
      setMessages((prev) => [
        ...prev,
        { id: `u-${Date.now()}`, sender: 'user', text: trimmed },
        { id: `s-${Date.now() + 1}`, sender: 'sheru', text: answer.text },
      ]);
      speakText(answer.text, activeLang, answer.phoneticTa);
    },
    [stage, handleLanguageSelect]
  );

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    stopListening();
    try {
      const rec = new Ctor();
      rec.lang = stage === 'choose_lang' ? 'en-IN' : lang === 'ta' ? 'ta-IN' : 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = (ev) => {
        const transcript = ev.results[0]?.[0]?.transcript || '';
        setIsListening(false);
        if (transcript) {
          handleUserQuestion(transcript, lang);
        }
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);

      recognitionRef.current = rec;
      setIsListening(true);
      rec.start();
    } catch {
      setIsListening(false);
    }
  }, [stage, lang, handleUserQuestion, stopListening]);

  const openSheru = () => {
    setIsOpen(true);
    if (messages.length === 0) {
      const greeting =
        'Hi! I am Sheru. Which language would you like to speak — English or Tamil?';
      setStage('choose_lang');
      setMessages([
        {
          id: 'sheru-greet',
          sender: 'sheru',
          text: 'வணக்கம்! Hi, I’m Sheru. Which language do you prefer — English or தமிழ்?',
        },
      ]);
      speakText(greeting, 'en');
    }
  };

  const closeSheru = () => {
    stopListening();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    handleUserQuestion(inputText, lang);
    setInputText('');
  };

  return (
    <>
      {/* Floating Sheru Boy Mascot Button on ALL Pages */}
      {!isOpen && (
        <motion.button
          type="button"
          onClick={openSheru}
          aria-label="Open Sheru Voice Assistant"
          animate={reducedMotion ? undefined : { y: [0, -6, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="fixed bottom-5 right-5 z-50 group flex items-center gap-2.5 rounded-full border border-[#9C2FF1]/40 bg-white pl-2 pr-4 py-1.5 shadow-[0_12px_32px_rgba(156,47,241,0.22)] hover:border-[#9C2FF1] hover:shadow-[0_14px_38px_rgba(156,47,241,0.34)] transition-all"
        >
          {/* Sheru White Lion in White Coat Avatar */}
          <div className="relative w-12 h-12 rounded-full bg-[#0B0B0D] border-2 border-[#9C2FF1] flex items-center justify-center overflow-hidden shadow-inner">
            <SheruLionIcon className="w-11 h-11" />
            <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-[#9C2FF1] ring-2 ring-[#0B0B0D] animate-pulse" />
          </div>

          <div className="text-left">
            <div className="text-xs font-extrabold text-[#0B0B0D] leading-tight">
              Sheru Boy
            </div>
            <div className="text-[10px] font-semibold text-[#9C2FF1] flex items-center gap-1">
              <Volume2 className="w-3 h-3" />
              <span>Ask INMY</span>
            </div>
          </div>
        </motion.button>
      )}

      {/* Sheru Voice Assistant Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.94 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-5 right-5 z-50 w-[340px] sm:w-[375px] rounded-3xl border border-[#E9E9EC] bg-white shadow-[0_24px_60px_rgba(11,11,13,0.18)] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="bg-[#0B0B0D] text-white px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#1B1926] border border-[#9C2FF1] flex items-center justify-center overflow-hidden">
                  <SheruLionIcon className="w-8 h-8" />
                </div>
                <div>
                  <div className="text-xs font-extrabold flex items-center gap-1.5">
                    <span>Sheru · INMY Assistant</span>
                    <Sparkles className="w-3 h-3 text-[#9C2FF1]" />
                  </div>
                  <div className="text-[10px] text-[#9A9BA1]">
                    {stage === 'choose_lang'
                      ? 'Choose Language'
                      : lang === 'ta'
                      ? 'தமிழில் பேசுங்கள்'
                      : 'Speaking in English'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {stage === 'chat' && (
                  <button
                    type="button"
                    onClick={() => handleLanguageSelect(lang === 'en' ? 'ta' : 'en')}
                    className="rounded-full bg-white/10 hover:bg-[#9C2FF1] px-2.5 py-1 text-[10px] font-bold transition-colors"
                  >
                    {lang === 'en' ? 'தமிழ்' : 'EN'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeSheru}
                  aria-label="Close Sheru Assistant"
                  className="rounded-full p-1 text-[#9A9BA1] hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="p-4 h-64 overflow-y-auto bg-[#F7F7F9] space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-[#0B0B0D] text-white rounded-br-sm'
                        : 'bg-white border border-[#E9E9EC] text-[#0B0B0D] rounded-bl-sm shadow-xs'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}

              {/* Language Picker Pills */}
              {stage === 'choose_lang' && (
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleLanguageSelect('en')}
                    className="flex-1 rounded-xl border border-[#9C2FF1]/40 bg-white hover:bg-[#F5EEFF] py-2 text-xs font-bold text-[#0B0B0D] transition-colors"
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLanguageSelect('ta')}
                    className="flex-1 rounded-xl border border-[#9C2FF1]/40 bg-white hover:bg-[#F5EEFF] py-2 text-xs font-bold text-[#9C2FF1] transition-colors"
                  >
                    தமிழ் (Tamil)
                  </button>
                </div>
              )}

              {/* Quick Suggestions in Chat Mode */}
              {stage === 'chat' && messages.length <= 3 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {(lang === 'ta'
                    ? ['Services என்ன?', 'Founder யாரு?', 'Careers & Internships', 'Contact விவரம்']
                    : ['What services?', 'Who is the founder?', 'AI & Neuroscience', 'Contact info']
                  ).map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => handleUserQuestion(chip, lang)}
                      className="rounded-full border border-[#E9E9EC] bg-white hover:border-[#9C2FF1] hover:bg-[#F5EEFF] px-2.5 py-1 text-[10px] font-semibold text-[#6B6870] hover:text-[#0B0B0D] transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Voice Mic + Text Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="p-3 bg-white border-t border-[#E9E9EC] flex items-center gap-2"
            >
              {speechSupported && (
                <button
                  type="button"
                  onClick={isListening ? stopListening : startListening}
                  aria-label={isListening ? 'Stop listening' : 'Speak to Sheru'}
                  className={`shrink-0 w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                    isListening
                      ? 'bg-[#9C2FF1] text-white animate-pulse shadow-[0_0_16px_rgba(156,47,241,0.5)]'
                      : 'bg-[#F5EEFF] text-[#9C2FF1] hover:bg-[#9C2FF1] hover:text-white'
                  }`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  isListening
                    ? lang === 'ta'
                      ? 'கேட்டுக்கொண்டிருக்கிறேன்...'
                      : 'Listening...'
                    : lang === 'ta'
                    ? 'INMY பற்றி கேளுங்கள்...'
                    : 'Ask anything about INMY...'
                }
                className="flex-1 rounded-full border border-[#E9E9EC] bg-[#F7F7F9] px-3.5 py-2 text-xs text-[#0B0B0D] placeholder:text-[#9A9BA1] focus:outline-none focus:border-[#9C2FF1]"
              />

              <button
                type="submit"
                aria-label="Send question"
                className="shrink-0 w-9 h-9 rounded-full bg-[#0B0B0D] hover:bg-[#9C2FF1] text-white flex items-center justify-center transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
