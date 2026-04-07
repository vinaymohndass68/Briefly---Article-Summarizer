import React, { useRef, useEffect, useState } from 'react';
import { SummaryStatus, TargetLanguage } from '../types';
import { SparklesIcon, TrashIcon, FileTextIcon, UploadIcon } from './Icons';

// Global types for CDN libraries
declare const pdfjsLib: any;
declare const mammoth: any;

interface InputSectionProps {
  text: string;
  setText: (text: string) => void;
  status: SummaryStatus;
  language: TargetLanguage;
  setLanguage: (lang: TargetLanguage) => void;
  charLimit: number;
  setCharLimit: (limit: number) => void;
  onSummarize: () => void;
  onClear: () => void;
}

const InputSection: React.FC<InputSectionProps> = ({ 
  text, 
  setText, 
  status, 
  language,
  setLanguage,
  charLimit,
  setCharLimit,
  onSummarize,
  onClear
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isParsing, setIsParsing] = useState(false);
  const isLoading = status === SummaryStatus.LOADING;
  const wordCount = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;

  useEffect(() => {
    if (textareaRef.current && status === SummaryStatus.IDLE) {
      textareaRef.current.focus();
    }
  }, [status]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value as TargetLanguage);
  };

  const handleCharLimitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val)) {
      setCharLimit(val);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    try {
      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          const strings = content.items.map((item: any) => item.str);
          fullText += strings.join(' ') + '\n';
        }
        setText(fullText);
      } else if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        setText(result.value);
      } else if (file.type === 'text/plain') {
        const textContent = await file.text();
        setText(textContent);
      } else {
        alert('Unsupported file type. Please upload a PDF, Word (.docx), or Text file.');
      }
    } catch (err) {
      console.error('Error parsing file:', err);
      alert('Error extracting text from file.');
    } finally {
      setIsParsing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept=".pdf,.docx,.txt"
        onChange={handleFileChange}
      />

      {/* Header */}
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
        <div className="flex items-center space-x-2 text-slate-700">
          <FileTextIcon size={20} className="text-primary-600" />
          <h2 className="font-semibold text-sm uppercase tracking-wider">Source Article</h2>
        </div>
        
        <div className="flex items-center space-x-4">
          <button 
            onClick={handleUploadClick}
            disabled={isParsing || isLoading}
            className="text-slate-500 hover:text-primary-600 transition-colors flex items-center space-x-1.5 text-sm group disabled:opacity-50"
            title="Upload PDF, Word or Text"
          >
            <UploadIcon size={16} className="group-hover:scale-110 transition-transform" />
            <span className="group-hover:underline">Upload</span>
          </button>

          {text && (
            <button 
              onClick={onClear}
              disabled={isParsing || isLoading}
              className="text-slate-400 hover:text-red-500 transition-colors flex items-center space-x-1 text-sm group disabled:opacity-50"
              title="Clear text"
            >
              <span className="group-hover:underline">Clear</span>
              <TrashIcon size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="flex-grow relative group">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          placeholder="Paste your long article or upload a document..."
          className={`w-full h-full p-6 resize-none focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-100 text-slate-700 leading-relaxed text-lg placeholder:text-slate-300 font-serif ${isParsing ? 'opacity-50 pointer-events-none' : ''}`}
          disabled={isLoading || isParsing}
        />
        
        {/* Helper overlay when empty */}
        {text.length === 0 && !isParsing && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-slate-300 opacity-50">
             <div className="text-center">
                <p className="text-4xl font-light mb-2">Paste Content</p>
                <p className="text-sm font-sans">or upload a document (.pdf, .docx, .txt)</p>
             </div>
          </div>
        )}

        {/* Parsing Overlay */}
        {isParsing && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/60 backdrop-blur-[1px] z-20">
             <div className="w-10 h-10 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin mb-3"></div>
             <p className="text-sm font-medium text-slate-600">Extracting content...</p>
          </div>
        )}
      </div>

      {/* Footer / Actions */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex flex-col lg:flex-row justify-between items-center gap-4">
        <span className="text-xs font-medium text-slate-400 font-sans hidden lg:inline-block w-24">
          {wordCount} words
        </span>

        <div className="flex flex-wrap items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end gap-y-3">
           {/* Character Limit */}
           <div className="flex items-center space-x-2">
             <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Max Chars</label>
             <input
                type="number"
                value={charLimit}
                onChange={handleCharLimitChange}
                disabled={isLoading || isParsing}
                min="100"
                max="5000"
                step="100"
                className="w-20 bg-white border border-slate-200 text-slate-700 py-2 px-3 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 hover:border-slate-300 transition-colors"
             />
           </div>

           {/* Language Selector */}
           <div className="flex items-center space-x-2">
             <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:block">Language</label>
             <div className="relative">
                <select
                  value={language}
                  onChange={handleLanguageChange}
                  disabled={isLoading || isParsing}
                  className="appearance-none bg-white border border-slate-200 text-slate-700 py-2.5 pl-4 pr-10 rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent cursor-pointer hover:border-slate-300 transition-colors"
                >
                  {Object.values(TargetLanguage).map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
             </div>
           </div>

           <button
             onClick={onSummarize}
             disabled={!text.trim() || isLoading || isParsing}
             className={`
               flex items-center space-x-2 px-6 py-2.5 rounded-full font-medium transition-all duration-200 shadow-md
               ${!text.trim() || isLoading || isParsing
                 ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
                 : 'bg-slate-900 text-white hover:bg-primary-600 hover:shadow-lg active:transform active:scale-95'
               }
             `}
           >
             {isLoading ? (
               <>
                 <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                   <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                   <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                 </svg>
                 <span>Analyzing...</span>
               </>
             ) : (
               <>
                 <SparklesIcon size={18} />
                 <span>Summarize</span>
               </>
             )}
           </button>
        </div>
      </div>
    </div>
  );
};

export default InputSection;