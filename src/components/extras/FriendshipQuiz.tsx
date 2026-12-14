import { useState } from 'react';
import { Award, Download, RotateCcw, Sparkles } from 'lucide-react';
import { soundEngine } from '../../utils/sound';

interface FriendshipQuizProps {
  recipientName: string;
  senderName: string;
  savedTitle: string | null;
  onCompleteQuiz: (title: string) => void;
}

interface QuizQuestion {
  question: string;
  options: Array<{ label: string; trait: 'spark' | 'cozy' | 'bold' | 'sage' }>;
}

const QUESTIONS: QuizQuestion[] = [
  {
    question: 'If we got a surprise free afternoon right now, what is the first move?',
    options: [
      { label: 'Spontaneous road trip with loud playlists', trait: 'bold' },
      { label: 'Hidden cafe with warm drinks and 3-hour catching up', trait: 'cozy' },
      { label: 'Trying the most dramatic dessert on the menu', trait: 'spark' },
      { label: 'Bookstore stroll followed by sunset talks', trait: 'sage' },
    ],
  },
  {
    question: 'What is your signature superpower as a best friend?',
    options: [
      { label: 'Turning any awkward silence into uncontrollable laughter', trait: 'spark' },
      { label: 'Giving eerily accurate life advice on the first try', trait: 'sage' },
      { label: 'Hyping up wild ideas until they actually happen', trait: 'bold' },
      { label: 'Making everyone around you instantly feel safe and seen', trait: 'cozy' },
    ],
  },
  {
    question: 'Pick your ideal birthday soundtrack vibe:',
    options: [
      { label: 'Golden hour indie & nostalgic throwbacks', trait: 'cozy' },
      { label: 'High-energy dance floor anthems', trait: 'spark' },
      { label: 'Cinematic movie-score main-character energy', trait: 'bold' },
      { label: 'Late-night acoustic & lo-fi starlight', trait: 'sage' },
    ],
  },
  {
    question: 'Which treasure belongs first in your personal Khazana?',
    options: [
      { label: 'An antique compass pointing toward new cities', trait: 'bold' },
      { label: 'A box of handwritten notes from favorite people', trait: 'cozy' },
      { label: 'A crystal bell that summons instant confetti', trait: 'spark' },
      { label: 'A timeless hourglass full of peaceful mornings', trait: 'sage' },
    ],
  },
];

const TITLES: Record<'spark' | 'cozy' | 'bold' | 'sage', { title: string; motto: string }> = {
  spark: {
    title: 'Supreme Keeper of Contagious Laughter',
    motto: 'Certified to brighten every room within ten seconds of arriving.',
  },
  cozy: {
    title: 'Royal Guardian of Warm Hearts & Safe Havens',
    motto: 'Certified to make every conversation feel like coming home.',
  },
  bold: {
    title: 'Grand Captain of Fearless Adventures',
    motto: 'Certified to turn ordinary days into legendary stories.',
  },
  sage: {
    title: 'Sovereign Keeper of Midnight Wisdom',
    motto: 'Certified to hold the sharpest insight and gentlest grace.',
  },
};

export function FriendshipQuiz({
  recipientName,
  senderName,
  savedTitle,
  onCompleteQuiz,
}: FriendshipQuizProps) {
  const safeName = recipientName.trim() || 'Best Friend';
  const [step, setStep] = useState(0);
  const [tallies, setTallies] = useState<Record<'spark' | 'cozy' | 'bold' | 'sage', number>>({
    spark: 0,
    cozy: 0,
    bold: 0,
    sage: 0,
  });
  const [awardedTitle, setAwardedTitle] = useState<string | null>(savedTitle);
  const [awardedMotto, setAwardedMotto] = useState<string>(
    'Officially certified as an irreplaceable treasure of the Khazana.'
  );

  const handleChoose = (trait: 'spark' | 'cozy' | 'bold' | 'sage') => {
    soundEngine.playSparkle();
    const nextTallies = { ...tallies, [trait]: tallies[trait] + 1 };
    setTallies(nextTallies);

    if (step + 1 < QUESTIONS.length) {
      setStep((s) => s + 1);
    } else {
      const winner = (Object.entries(nextTallies) as Array<
        ['spark' | 'cozy' | 'bold' | 'sage', number]
      >).sort((a, b) => b[1] - a[1])[0][0];
      const result = TITLES[winner];
      setAwardedTitle(result.title);
      setAwardedMotto(result.motto);
      soundEngine.playClueSolved();
      onCompleteQuiz(result.title);
    }
  };

  const handleDownloadCertificate = () => {
    soundEngine.playClick();
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Cream heirloom parchment background
    ctx.fillStyle = '#FBF7EF';
    ctx.fillRect(0, 0, 1200, 800);

    // Double gold antique frame
    ctx.strokeStyle = '#C7922E';
    ctx.lineWidth = 8;
    ctx.strokeRect(36, 36, 1128, 728);
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 54, 1092, 692);

    // Header kicker
    ctx.fillStyle = '#9B2F43';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OFFICIAL BIRTHDAY KHAZANA CERTIFICATE', 600, 138);

    // Recipient Name
    ctx.fillStyle = '#1E1915';
    ctx.font = '700 64px Georgia, serif';
    ctx.fillText(safeName, 600, 250);

    ctx.fillStyle = '#5A4D41';
    ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('is hereby honored on this birthday with the royal title of', 600, 315);

    // Awarded Title
    ctx.fillStyle = '#8C5E1A';
    ctx.font = '600 40px Georgia, serif';
    ctx.fillText(awardedTitle || TITLES.spark.title, 600, 405);

    // Motto
    ctx.fillStyle = '#3B332C';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.fillText(`“${awardedMotto}”`, 600, 475);

    // Decorative gold divider
    ctx.strokeStyle = '#D5A241';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(360, 540);
    ctx.lineTo(840, 540);
    ctx.stroke();

    // Wax Seal Emblem
    ctx.beginPath();
    ctx.arc(600, 625, 44, 0, Math.PI * 2);
    ctx.fillStyle = '#B8344B';
    ctx.fill();
    ctx.fillStyle = '#FBF7EF';
    ctx.font = '600 15px Georgia, serif';
    ctx.fillText('SEALED', 600, 631);

    // Signature & Date
    ctx.fillStyle = '#5A4D41';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Presented by: ${senderName}`, 120, 640);
    ctx.textAlign = 'right';
    ctx.fillText(`Date: ${new Date().toLocaleDateString()}`, 1080, 640);

    const link = document.createElement('a');
    link.download = `khazana-birthday-certificate-${safeName.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  if (awardedTitle) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border-2 border-[#E0AD48]/50 bg-[#FBF7EF] p-8 text-center text-[#1E1915] sm:p-12">
          <Award className="mx-auto h-10 w-10 text-[#B88424]" aria-hidden="true" />
          <p className="mt-3 text-xs font-semibold tracking-wide text-[#9B2F43]">
            Official Khazana Birthday Certificate
          </p>
          <h2 className="mt-3 font-display text-4xl font-semibold text-[#1E1915]">
            {safeName}
          </h2>
          <p className="mt-3 text-sm text-[#5A4D41]">
            is officially honored with the royal friendship title of
          </p>
          <p className="mt-3 font-display text-2xl font-semibold text-[#8C5E1A] sm:text-3xl">
            {awardedTitle}
          </p>
          <p className="mx-auto mt-3 max-w-lg font-display text-base italic text-[#463C34]">
            “{awardedMotto}”
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-[#1E1915]/10 pt-6">
            <button
              type="button"
              onClick={handleDownloadCertificate}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1E1915] px-5 py-2.5 text-sm font-semibold text-[#FBF7EF] transition-colors hover:bg-[#332B25] whitespace-nowrap cursor-pointer"
            >
              <Download className="h-4 w-4 text-[#E0AD48]" aria-hidden="true" />
              Download Certificate PNG
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setAwardedTitle(null);
                setStep(0);
                setTallies({ spark: 0, cozy: 0, bold: 0, sage: 0 });
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1E1915]/20 px-4 py-2.5 text-xs font-medium text-[#3B332C] transition-colors hover:bg-[#1E1915]/5 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retake Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQ = QUESTIONS[step];

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-white/10 bg-[#131E33] p-6 sm:p-9">
      <div className="flex items-center justify-between border-b border-white/10 pb-4 text-xs text-[#9AA6BC]">
        <span className="inline-flex items-center gap-1.5 text-[#E0AD48]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Royal Best-Friend Title Quiz
        </span>
        <span className="font-mono-tabular">
          Question 0{step + 1} / 0{QUESTIONS.length}
        </span>
      </div>

      <h2 className="mt-5 font-display text-2xl font-semibold text-[#FBF7EF]">
        {currentQ.question}
      </h2>

      <div className="mt-6 space-y-3">
        {currentQ.options.map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => handleChoose(opt.trait)}
            className="flex min-h-[52px] w-full items-center justify-between rounded-xl border border-white/12 bg-[#0F192B] px-5 py-3.5 text-left text-sm font-medium text-[#FBF7EF] transition-colors hover:border-[#E0AD48] hover:bg-[#192842] cursor-pointer"
          >
            <span>{opt.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
