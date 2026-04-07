import React, { useState } from 'react';
import InputSection from './components/InputSection';
import OutputSection from './components/OutputSection';
import { summarizeArticle } from './services/geminiService';
import { SummaryStatus, TargetLanguage } from './types';

const App: React.FC = () => {
  const [inputText, setInputText] = useState<string>('');
  const [summaryText, setSummaryText] = useState<string | null>(null);
  const [status, setStatus] = useState<SummaryStatus>(SummaryStatus.IDLE);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [language, setLanguage] = useState<TargetLanguage>(TargetLanguage.ENGLISH);
  const [charLimit, setCharLimit] = useState<number>(1000);

  const handleSummarize = async () => {
    if (!inputText.trim()) return;

    setStatus(SummaryStatus.LOADING);
    setErrorMsg(null);
    setSummaryText(null);

    try {
      const result = await summarizeArticle(inputText, language, charLimit);
      setSummaryText(result);
      setStatus(SummaryStatus.SUCCESS);
    } catch (error: any) {
      console.error(error);
      setStatus(SummaryStatus.ERROR);
      setErrorMsg(error.message || "An unexpected error occurred.");
    }
  };

  const handleClear = () => {
    setInputText('');
    setSummaryText(null);
    setStatus(SummaryStatus.IDLE);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Navbar / Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
                <span className="text-white font-serif font-bold text-lg">B</span>
             </div>
             <h1 className="text-xl font-bold text-slate-900 tracking-tight">Briefly</h1>
          </div>
          <a 
            href="#" 
            className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors hidden sm:block"
          >
            About
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)] min-h-[600px]">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
            
            {/* Left Column: Input */}
            <div className="h-full flex flex-col">
              <InputSection 
                text={inputText}
                setText={setInputText}
                status={status}
                language={language}
                setLanguage={setLanguage}
                charLimit={charLimit}
                setCharLimit={setCharLimit}
                onSummarize={handleSummarize}
                onClear={handleClear}
              />
            </div>

            {/* Right Column: Output */}
            <div className="h-full flex flex-col">
               <OutputSection 
                 summary={summaryText}
                 status={status}
                 errorMessage={errorMsg}
                 language={language}
               />
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;