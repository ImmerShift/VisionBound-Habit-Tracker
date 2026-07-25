import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Download, Loader2 } from 'lucide-react';
import { Course } from '../types';

interface CertificateGeneratorProps {
  course: Course;
  userName: string;
}

const CertificateGenerator: React.FC<CertificateGeneratorProps> = ({ course, userName }) => {
  const certificateRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownload = async () => {
    if (!certificateRef.current) return;
    setIsGenerating(true);
    try {
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        useCORS: true,
        logging: false
      });
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);
      pdf.save(`Certificate_${course.title.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error('Error generating certificate:', error);
    }
    setIsGenerating(false);
  };

  return (
    <div>
      <div className="mb-6 flex justify-between items-center bg-indigo-50 p-4 rounded-xl border border-indigo-100">
        <div>
          <h3 className="font-bold text-indigo-900">Congratulations!</h3>
          <p className="text-sm text-indigo-700">You have completed 100% of this course and earned a certificate.</p>
        </div>
        <button 
          onClick={handleDownload}
          disabled={isGenerating}
          className="bg-[#192f61] text-white px-5 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-[#122247] transition-colors disabled:opacity-50"
        >
          {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
          {isGenerating ? 'Generating...' : 'Download PDF'}
        </button>
      </div>

      {/* Hidden Certificate Element for html2canvas */}
      <div className="overflow-hidden h-0 w-0 absolute opacity-0 pointer-events-none">
        <div 
          ref={certificateRef}
          className="bg-white w-[1123px] h-[794px] relative flex flex-col items-center justify-center text-center p-20"
          style={{
            fontFamily: "'Inter', sans-serif",
            backgroundImage: "url('https://images.unsplash.com/photo-1557683311-eac922347aa1?ixlib=rb-1.2.1&auto=format&fit=crop&w=2000&q=80')",
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="absolute inset-0 bg-white/90 backdrop-blur-sm" />
          <div className="absolute inset-4 border-2 border-indigo-900/20" />
          <div className="absolute inset-6 border border-indigo-900/10" />
          
          <div className="relative z-10 w-full">
            <h1 className="text-[#192f61] text-6xl font-black uppercase tracking-widest mb-4">Certificate</h1>
            <p className="text-xl text-indigo-600 tracking-widest uppercase mb-16">of Completion</p>
            
            <p className="text-slate-600 text-lg mb-4">This is to certify that</p>
            <h2 className="text-5xl font-bold text-slate-800 mb-8 pb-4 border-b-2 border-slate-300 inline-block px-12">{userName}</h2>
            
            <p className="text-slate-600 text-lg mb-4">has successfully completed the course</p>
            <h3 className="text-3xl font-bold text-[#192f61] mb-16">{course.title}</h3>
            
            <div className="flex justify-between w-full max-w-3xl mx-auto items-end mt-12">
              <div className="text-center w-64">
                <div className="border-b border-slate-400 mb-2 pb-2">
                  <span className="font-bold text-slate-800">{new Date().toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-slate-500 uppercase tracking-widest">Date</p>
              </div>
              
              <div className="w-32 h-32 bg-indigo-100 rounded-full flex items-center justify-center border-4 border-white shadow-xl rotate-12">
                <div className="text-center">
                  <span className="block font-black text-indigo-900 leading-none">100%</span>
                  <span className="text-[10px] uppercase font-bold text-indigo-600">Complete</span>
                </div>
              </div>
              
              <div className="text-center w-64">
                <div className="border-b border-slate-400 mb-2 pb-2">
                  <span className="font-bold text-slate-800" style={{ fontFamily: "'Brush Script MT', cursive", fontSize: '24px' }}>VisionBound</span>
                </div>
                <p className="text-sm text-slate-500 uppercase tracking-widest">Authorized Signature</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateGenerator;
