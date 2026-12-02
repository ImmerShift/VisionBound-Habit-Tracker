import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  Award,
  Check,
  Copy,
  Download,
  Edit3,
  Loader2,
  Printer,
  ShieldCheck
} from 'lucide-react';
import { CertificateTemplate, Course, IssuedCertificate, LearningProgram } from '../types';

export interface CertificateGeneratorProps {
  certificate?: IssuedCertificate;
  course?: Course;
  program?: LearningProgram;
  studentName?: string;
  userName?: string;
  courseTitle?: string;
  completionDate?: string;
  instructorName?: string;
  pathCourseTitles?: string[];
  onChangeTemplate?: (template: CertificateTemplate) => void;
  compact?: boolean;
}

const TEMPLATES: { id: CertificateTemplate; label: string }[] = [
  { id: 'classic', label: 'Classic Parchment' },
  { id: 'executive', label: 'Executive Navy' },
  { id: 'minimal', label: 'Modern Institutional' }
];

function formatCompletionDate(input?: string): string {
  const parsed = input ? new Date(input) : new Date();
  if (Number.isNaN(parsed.getTime())) {
    return input || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

const CornerOrnament: React.FC<{ color: string; className?: string; size?: number }> = ({
  color,
  className = '',
  size = 44
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none ${className}`}
    aria-hidden="true"
  >
    <path d="M2 2H46V6H6V46H2V2Z" fill={color} fillOpacity="0.45" />
    <path d="M10 10H32V12H12V32H10V10Z" fill={color} fillOpacity="0.3" />
    <circle cx="15" cy="15" r="2" fill={color} fillOpacity="0.55" />
  </svg>
);

const OfficialSeal: React.FC<{ variant: 'navy' | 'gold' | 'minimal'; previewScale: boolean }> = ({
  variant,
  previewScale
}) => {
  const size = previewScale ? 46 : 110;
  const stroke = variant === 'gold' ? '#eab308' : variant === 'navy' ? '#192f61' : '#334155';
  const fillBg = variant === 'gold' ? 'rgba(234,179,8,0.12)' : variant === 'navy' ? 'rgba(25,47,97,0.06)' : '#f8fafc';
  const textColor = variant === 'gold' ? '#fde68a' : variant === 'navy' ? '#192f61' : '#0f172a';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="60" cy="60" r="54" fill={fillBg} stroke={stroke} strokeWidth="2.5" />
      <circle cx="60" cy="60" r="46" stroke={stroke} strokeWidth="1" strokeDasharray="3 3" />
      <circle cx="60" cy="60" r="36" stroke={stroke} strokeWidth="1.2" strokeOpacity="0.5" />
      <text
        x="60"
        y="55"
        textAnchor="middle"
        fill={textColor}
        fontSize="18"
        fontWeight="700"
        fontFamily="'JetBrains Mono', monospace"
      >
        100%
      </text>
      <text
        x="60"
        y="71"
        textAnchor="middle"
        fill={textColor}
        fontSize="8.5"
        fontWeight="600"
        letterSpacing="2"
        fontFamily="'Plus Jakarta Sans', sans-serif"
      >
        VERIFIED
      </text>
    </svg>
  );
};

const SignatureFlourish: React.FC<{ color: string; previewScale: boolean }> = ({ color, previewScale }) => (
  <svg
    width={previewScale ? 72 : 168}
    height={previewScale ? 18 : 38}
    viewBox="0 0 180 42"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="mx-auto"
    aria-hidden="true"
  >
    <path
      d="M8 30C24 10 38 6 48 22C54 31 64 12 78 18C88 22 96 29 108 16C116 7 124 26 138 22C150 19 160 15 172 18"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeOpacity="0.7"
    />
  </svg>
);

const CertificateGenerator: React.FC<CertificateGeneratorProps> = ({
  certificate,
  course,
  program,
  studentName,
  userName,
  courseTitle,
  completionDate,
  instructorName: instructorNameProp,
  pathCourseTitles,
  onChangeTemplate,
  compact = false
}) => {
  const certificateRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);
  const [localTemplate, setLocalTemplate] = useState<CertificateTemplate>(
    certificate?.template || 'classic'
  );
  const [copied, setCopied] = useState(false);
  const [isEditingRecipient, setIsEditingRecipient] = useState(false);
  const [customRecipient, setCustomRecipient] = useState<string>('');

  const activeTemplate = certificate?.template || localTemplate;
  const defaultHolderName = studentName || certificate?.userName || userName || 'VisionBound Learner';
  const holderName = customRecipient.trim() || defaultHolderName;

  const isProgramPath = Boolean(program || certificate?.targetType === 'program');
  const resolvedTitle =
    courseTitle || certificate?.targetTitle || program?.title || course?.title || 'VisionBound Course Path';
  const targetTypeLabel = isProgramPath ? 'Learning Path' : 'Course';
  const resolvedInstructor =
    instructorNameProp || certificate?.instructorName || course?.instructorName || 'VisionBound Faculty';
  const resolvedDate = formatCompletionDate(completionDate || certificate?.issuedAt);
  const verificationCode = certificate?.verificationCode || `VB-${new Date().getFullYear()}-0001`;
  const credentialSubtitle = program?.badgeTitle || (isProgramPath ? 'Certification Track' : 'Certificate of Mastery');

  const handleSelectTemplate = (tpl: CertificateTemplate) => {
    setLocalTemplate(tpl);
    if (onChangeTemplate) onChangeTemplate(tpl);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(verificationCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const renderCertificateCanvas = async () => {
    if (!certificateRef.current) return null;
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    return html2canvas(certificateRef.current, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: activeTemplate === 'executive' ? '#0f1f42' : activeTemplate === 'classic' ? '#fbf9f5' : '#ffffff'
    });
  };

  const handleDownloadPdf = async () => {
    setIsGeneratingPdf(true);
    try {
      const canvas = await renderCertificateCanvas();
      if (!canvas) return;
      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      const safeFileTitle = resolvedTitle.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
      pdf.save(`VisionBound_Certificate_${safeFileTitle}.pdf`);
    } catch (error) {
      console.error('Error generating certificate PDF:', error);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Safe iframe-friendly print flow (avoids window.open while printing full-bleed landscape)
  const handlePrintCertificate = async () => {
    setIsPrinting(true);
    try {
      const canvas = await renderCertificateCanvas();
      if (!canvas) return;
      const imgData = canvas.toDataURL('image/png', 1.0);

      const printFrame = document.createElement('iframe');
      printFrame.style.position = 'fixed';
      printFrame.style.right = '0';
      printFrame.style.bottom = '0';
      printFrame.style.width = '0';
      printFrame.style.height = '0';
      printFrame.style.border = '0';
      document.body.appendChild(printFrame);

      const frameDoc = printFrame.contentWindow?.document;
      if (!frameDoc) {
        document.body.removeChild(printFrame);
        return;
      }

      frameDoc.open();
      frameDoc.write(`<!DOCTYPE html>
<html>
  <head>
    <title>VisionBound Certificate - ${resolvedTitle.replace(/</g, '&lt;')}</title>
    <style>
      @page { size: A4 landscape; margin: 0; }
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        background: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
      }
    </style>
  </head>
  <body>
    <img src="${imgData}" alt="Certificate of Completion" />
  </body>
</html>`);
      frameDoc.close();

      window.setTimeout(() => {
        try {
          printFrame.contentWindow?.focus();
          printFrame.contentWindow?.print();
        } finally {
          window.setTimeout(() => {
            if (printFrame.parentNode) {
              printFrame.parentNode.removeChild(printFrame);
            }
          }, 1500);
        }
      }, 250);
    } catch (error) {
      console.error('Error printing certificate:', error);
    } finally {
      setIsPrinting(false);
    }
  };

  const renderCertificateArt = (previewScale = false) => {
    const isExec = activeTemplate === 'executive';
    const isMinimal = activeTemplate === 'minimal';
    const serifFont = "'Cormorant Garamond', Georgia, serif";
    const sansFont = "'Plus Jakarta Sans', 'Inter', sans-serif";
    const monoFont = "'JetBrains Mono', ui-monospace, monospace";

    if (isMinimal) {
      return (
        <div
          className={`relative flex flex-col justify-between bg-white text-slate-900 border border-slate-200 overflow-hidden ${
            previewScale ? 'p-6 sm:p-8 aspect-[1.414/1] w-full rounded-xl' : 'w-[1123px] h-[794px] p-20'
          }`}
          style={{ fontFamily: sansFont }}
        >
          {/* Top hairline header */}
          <div className="flex items-start justify-between border-b border-slate-200 pb-4">
            <div>
              <p
                className={`${previewScale ? 'text-[10px]' : 'text-xs'} font-bold tracking-[0.22em] text-[#192f61] uppercase`}
              >
                VisionBound Academy
              </p>
              <p className={`${previewScale ? 'text-[9px]' : 'text-xs'} text-slate-500 mt-0.5`}>
                Official {targetTypeLabel} Credential · {credentialSubtitle}
              </p>
            </div>
            <div
              className={`${previewScale ? 'text-[9px]' : 'text-xs'} text-slate-500 text-right`}
              style={{ fontFamily: monoFont }}
            >
              <span className="block text-slate-400">Credential ID</span>
              <span className="font-semibold text-slate-800">{verificationCode}</span>
            </div>
          </div>

          {/* Center body */}
          <div className="my-auto text-left max-w-4xl">
            <p className={`${previewScale ? 'text-[10px] mb-1.5' : 'text-sm mb-3'} text-slate-500 uppercase tracking-[0.18em]`}>
              Certificate of Completion
            </p>
            <h2
              className={`${previewScale ? 'text-2xl sm:text-3xl mb-3' : 'text-6xl mb-6'} font-semibold text-[#192f61] leading-tight`}
              style={{ fontFamily: serifFont }}
            >
              {holderName}
            </h2>
            <p className={`${previewScale ? 'text-[10px] mb-1' : 'text-base mb-2'} text-slate-600`}>
              has satisfied all curriculum requirements and completed the {targetTypeLabel.toLowerCase()}:
            </p>
            <h3 className={`${previewScale ? 'text-sm sm:text-base' : 'text-3xl'} font-bold text-slate-900 leading-snug`}>
              {resolvedTitle}
            </h3>

            {pathCourseTitles && pathCourseTitles.length > 0 && (
              <p className={`${previewScale ? 'text-[8px] mt-2' : 'text-xs mt-4'} text-slate-500 leading-relaxed`}>
                Completed Modules: {pathCourseTitles.join(' · ')}
              </p>
            )}
          </div>

          {/* Bottom signature & date footer */}
          <div className="flex items-end justify-between border-t border-slate-200 pt-4">
            <div>
              <p className={`${previewScale ? 'text-[8px]' : 'text-xs'} text-slate-400 uppercase tracking-widest`}>
                Completion Date
              </p>
              <p
                className={`${previewScale ? 'text-[10px]' : 'text-base'} font-semibold text-slate-900 mt-0.5`}
                style={{ fontFamily: monoFont }}
              >
                {resolvedDate}
              </p>
            </div>

            <OfficialSeal variant="minimal" previewScale={previewScale} />

            <div className="text-right">
              <p className={`${previewScale ? 'text-[8px]' : 'text-xs'} text-slate-400 uppercase tracking-widest`}>
                Certifying Faculty
              </p>
              <p className={`${previewScale ? 'text-[10px]' : 'text-base'} font-semibold text-slate-900 mt-0.5`}>
                {resolvedInstructor}
              </p>
            </div>
          </div>
        </div>
      );
    }

    const ornamentColor = isExec ? '#eab308' : '#192f61';

    return (
      <div
        className={`relative flex flex-col items-center justify-center text-center overflow-hidden ${
          isExec ? 'bg-[#0f1f42] text-white' : 'bg-[#fbf9f5] text-[#1c1917]'
        } ${previewScale ? 'p-6 sm:p-8 aspect-[1.414/1] w-full rounded-xl' : 'w-[1123px] h-[794px] p-20'}`}
        style={{ fontFamily: sansFont }}
      >
        {/* Archival Double Border */}
        <div
          className={`absolute ${previewScale ? 'inset-2.5' : 'inset-6'} border-2 pointer-events-none ${
            isExec ? 'border-amber-300/45' : 'border-[#192f61]/30'
          }`}
        />
        <div
          className={`absolute ${previewScale ? 'inset-4' : 'inset-9'} border pointer-events-none ${
            isExec ? 'border-amber-200/20' : 'border-[#78350f]/20'
          }`}
        />

        {/* Corner Ornaments */}
        <CornerOrnament
          color={ornamentColor}
          size={previewScale ? 22 : 48}
          className={`absolute ${previewScale ? 'top-2.5 left-2.5' : 'top-6 left-6'}`}
        />
        <CornerOrnament
          color={ornamentColor}
          size={previewScale ? 22 : 48}
          className={`absolute rotate-90 ${previewScale ? 'top-2.5 right-2.5' : 'top-6 right-6'}`}
        />
        <CornerOrnament
          color={ornamentColor}
          size={previewScale ? 22 : 48}
          className={`absolute -rotate-90 ${previewScale ? 'bottom-2.5 left-2.5' : 'bottom-6 left-6'}`}
        />
        <CornerOrnament
          color={ornamentColor}
          size={previewScale ? 22 : 48}
          className={`absolute rotate-180 ${previewScale ? 'bottom-2.5 right-2.5' : 'bottom-6 right-6'}`}
        />

        <div className="relative z-10 w-full flex flex-col items-center">
          <p
            className={`${previewScale ? 'text-[8px] mb-1' : 'text-xs mb-3'} font-bold uppercase tracking-[0.28em] ${
              isExec ? 'text-amber-300' : 'text-[#192f61]'
            }`}
          >
            VisionBound Academy · {credentialSubtitle}
          </p>

          <h1
            className={`${previewScale ? 'text-xl sm:text-2xl mb-1' : 'text-6xl mb-2'} font-semibold tracking-tight ${
              isExec ? 'text-white' : 'text-[#192f61]'
            }`}
            style={{ fontFamily: serifFont }}
          >
            Certificate of Completion
          </h1>

          <p
            className={`${previewScale ? 'text-[9px] mb-2.5' : 'text-base mb-8'} italic ${
              isExec ? 'text-slate-300' : 'text-stone-500'
            }`}
            style={{ fontFamily: serifFont }}
          >
            This official credential certifies that
          </p>

          <h2
            className={`${previewScale ? 'text-lg sm:text-2xl px-6 pb-1 mb-2.5' : 'text-6xl px-16 pb-4 mb-7'} font-bold border-b leading-none ${
              isExec ? 'text-amber-200 border-amber-300/40' : 'text-stone-900 border-stone-300'
            }`}
            style={{ fontFamily: serifFont }}
          >
            {holderName}
          </h2>

          <p
            className={`${previewScale ? 'text-[9px] mb-1' : 'text-base mb-2.5'} ${
              isExec ? 'text-slate-300' : 'text-stone-600'
            }`}
          >
            has successfully completed all requirements for the {targetTypeLabel.toLowerCase()}
          </p>

          <h3
            className={`${previewScale ? 'text-xs sm:text-sm mb-2' : 'text-3xl mb-4'} font-bold max-w-3xl leading-snug ${
              isExec ? 'text-white' : 'text-[#192f61]'
            }`}
          >
            {resolvedTitle}
          </h3>

          {pathCourseTitles && pathCourseTitles.length > 0 && (
            <p
              className={`${previewScale ? 'text-[7px] mb-3 max-w-xs' : 'text-xs mb-8 max-w-2xl'} ${
                isExec ? 'text-slate-300' : 'text-stone-500'
              }`}
            >
              Path Curriculum: {pathCourseTitles.join(' · ')}
            </p>
          )}

          <div
            className={`grid grid-cols-3 items-end w-full ${
              previewScale ? 'max-w-md mt-2 gap-2' : 'max-w-4xl mt-8 gap-8'
            } mx-auto`}
          >
            <div className="text-center">
              <p
                className={`${previewScale ? 'text-[9px] pb-1' : 'text-base pb-2'} font-semibold border-b ${
                  isExec ? 'text-white border-amber-200/30' : 'text-stone-800 border-stone-300'
                }`}
                style={{ fontFamily: monoFont }}
              >
                {resolvedDate}
              </p>
              <p
                className={`${previewScale ? 'text-[7px] mt-1' : 'text-xs mt-1.5'} uppercase tracking-widest ${
                  isExec ? 'text-slate-400' : 'text-stone-500'
                }`}
              >
                Completion Date
              </p>
            </div>

            <div className="flex justify-center">
              <OfficialSeal variant={isExec ? 'gold' : 'navy'} previewScale={previewScale} />
            </div>

            <div className="text-center">
              <SignatureFlourish color={isExec ? '#fde68a' : '#192f61'} previewScale={previewScale} />
              <p
                className={`${previewScale ? 'text-[9px] pb-1' : 'text-base pb-2'} font-semibold border-b ${
                  isExec ? 'text-white border-amber-200/30' : 'text-stone-800 border-stone-300'
                }`}
              >
                {resolvedInstructor}
              </p>
              <p
                className={`${previewScale ? 'text-[7px] mt-1' : 'text-xs mt-1.5'} uppercase tracking-widest ${
                  isExec ? 'text-slate-400' : 'text-stone-500'
                }`}
              >
                Lead Instructor
              </p>
            </div>
          </div>

          <p
            className={`${previewScale ? 'text-[7px] mt-2.5' : 'text-xs mt-7'} ${
              isExec ? 'text-slate-400' : 'text-stone-400'
            }`}
            style={{ fontFamily: monoFont }}
          >
            Verification ID: {verificationCode}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
      {/* Header Metadata & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#192f61]/10 text-[#192f61] flex items-center justify-center shrink-0">
            <Award size={20} />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
              <ShieldCheck size={14} />
              <span>Verified {targetTypeLabel} Certificate</span>
            </div>
            <h3 className="font-bold text-slate-900 text-base leading-snug mt-0.5">{resolvedTitle}</h3>
            <p className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5">
              <span>Awarded to <strong className="text-slate-700">{holderName}</strong></span>
              <span aria-hidden="true">·</span>
              <span>Completed {resolvedDate}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-slate-700">{verificationCode}</span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 text-[#192f61] hover:underline font-semibold ml-1"
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                <span>{copied ? 'Copied' : 'Copy ID'}</span>
              </button>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrintCertificate}
            disabled={isPrinting || isGeneratingPdf}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-slate-50 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isPrinting ? <Loader2 size={14} className="animate-spin" /> : <Printer size={14} />}
            <span>{isPrinting ? 'Preparing...' : 'Print'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isGeneratingPdf || isPrinting}
            className="bg-[#192f61] text-white px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#122247] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            {isGeneratingPdf ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            <span>{isGeneratingPdf ? 'Exporting PDF...' : 'Download PDF'}</span>
          </button>
        </div>
      </div>

      {!compact && (
        <div className="mt-5 space-y-4">
          {/* Style Switcher & Optional Recipient Name Formatting */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Template</span>
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      activeTemplate === tpl.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            {isEditingRecipient ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={customRecipient || defaultHolderName}
                  onChange={(e) => setCustomRecipient(e.target.value)}
                  placeholder="Formal name for diploma..."
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-900 outline-none focus:bg-white focus:border-[#192f61]"
                />
                <button
                  type="button"
                  onClick={() => setIsEditingRecipient(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  Done
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setCustomRecipient(holderName);
                  setIsEditingRecipient(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 self-start sm:self-auto whitespace-nowrap shrink-0"
              >
                <Edit3 size={13} />
                <span>Customize Name on Diploma</span>
              </button>
            )}
          </div>

          {/* Scaled Live Certificate Preview */}
          <div className="max-w-2xl mx-auto">{renderCertificateArt(true)}</div>
        </div>
      )}

      {/* Off-screen full-resolution A4 landscape target for PDF & Print rendering */}
      <div
        className="overflow-hidden h-0 w-0 fixed -left-[9999px] top-0 pointer-events-none"
        aria-hidden="true"
      >
        <div ref={certificateRef}>{renderCertificateArt(false)}</div>
      </div>
    </div>
  );
};

export default CertificateGenerator;
