import React, { useState } from 'react';
import { SummaryStatus, TargetLanguage } from '../types';
import SimpleMarkdownRenderer from './SimpleMarkdownRenderer';
import { ClipboardIcon, CheckIcon, SparklesIcon } from './Icons';

interface OutputSectionProps {
  summary: string | null;
  status: SummaryStatus;
  errorMessage: string | null;
  language?: TargetLanguage;
}

const OutputSection: React.FC<OutputSectionProps> = ({ 
  summary, 
  status, 
  errorMessage, 
  language = TargetLanguage.ENGLISH 
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (summary) {
      navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Status Rendering Logic
  if (status === SummaryStatus.IDLE) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-300">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-300">
           <SparklesIcon size={32} />
        </div>
        <h3 className="text-lg font-medium text-slate-900 mb-2">Ready to Summarize</h3>
        <p className="text-slate-500 max-w-sm">
          Paste your article on the left and hit the summarize button to get a concise bulleted list of key points.
        </p>
      </div>
    );
  }

  if (status === SummaryStatus.LOADING) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-12 bg-white rounded-2xl shadow-sm border border-slate-200">
         {/* Simple Skeleton Loader */}
         <div className="w-full max-w-md space-y-4 animate-pulse">
            <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            <div className="h-4 bg-slate-200 rounded w-full"></div>
            <div className="h-4 bg-slate-200 rounded w-5/6"></div>
            <div className="space-y-2 pt-4">
                <div className="h-3 bg-slate-100 rounded w-full"></div>
                <div className="h-3 bg-slate-100 rounded w-full"></div>
                <div className="h-3 bg-slate-100 rounded w-2/3"></div>
            </div>
            <div className="space-y-2 pt-4">
                <div className="h-3 bg-slate-100 rounded w-full"></div>
                <div className="h-3 bg-slate-100 rounded w-full"></div>
            </div>
         </div>
         <p className="mt-8 text-sm font-medium text-primary-600 animate-pulse">Extracting key insights...</p>
      </div>
    );
  }

  if (status === SummaryStatus.ERROR) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-red-50 rounded-2xl border border-red-100">
        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-500">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
        </div>
        <h3 className="text-lg font-medium text-red-900 mb-2">Something went wrong</h3>
        <p className="text-red-700 max-w-sm mb-4">
          {errorMessage || "We couldn't generate a summary at this time. Please try again."}
        </p>
      </div>
    );
  }

  // SUCCESS state
  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden ring-1 ring-black/5">
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-primary-600 to-primary-700 border-b border-primary-800 flex justify-between items-center text-white">
        <div className="flex items-center space-x-2">
          <SparklesIcon size={20} className="text-primary-200" />
          <h2 className="font-semibold text-sm uppercase tracking-wider">
            Key Points
            {language && language !== TargetLanguage.ENGLISH && (
              <span className="ml-2 px-2 py-0.5 rounded-full bg-white/20 text-xs text-white capitalize font-sans normal-case tracking-normal">
                {language}
              </span>
            )}
          </h2>
        </div>
        <button
          onClick={handleCopy}
          className="p-2 hover:bg-white/10 rounded-lg transition-colors text-primary-50 focus:outline-none focus:ring-2 focus:ring-white/50"
          title="Copy to clipboard"
        >
          {copied ? <CheckIcon size={20} /> : <ClipboardIcon size={20} />}
        </button>
      </div>

      {/* Content */}
      <div className="flex-grow overflow-y-auto p-8 custom-scrollbar">
        {summary ? (
           <SimpleMarkdownRenderer content={summary} language={language} />
        ) : (
            <p className="text-slate-400 italic">No content generated.</p>
        )}
      </div>
      
       {/* Footer Branding */}
       <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 text-right">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Powered by Gemini</span>
       </div>
    </div>
  );
};

export default OutputSection;