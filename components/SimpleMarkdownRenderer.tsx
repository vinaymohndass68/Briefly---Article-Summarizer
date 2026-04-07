import React from 'react';
import { TargetLanguage } from '../types';

interface SimpleMarkdownRendererProps {
  content: string;
  language?: TargetLanguage;
}

const SimpleMarkdownRenderer: React.FC<SimpleMarkdownRendererProps> = ({ 
  content, 
  language = TargetLanguage.ENGLISH 
}) => {
  // Split content by newlines
  const lines = content.split('\n');

  // Determine font based on language
  const getFontClass = () => {
    switch (language) {
      case TargetLanguage.HINDI:
      case TargetLanguage.SANSKRIT:
        return 'font-devanagari'; // Using Noto Sans Devanagari
      case TargetLanguage.TAMIL:
        return 'font-tamil'; // Using Noto Sans Tamil
      default:
        return 'font-serif'; // Default to Merriweather for English
    }
  };

  const fontClass = getFontClass();

  // Helper to parse bold syntax **text** within a line
  const parseBold = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index} className={`font-bold text-slate-900 ${language === TargetLanguage.TAMIL ? 'font-tamil' : ''}`}>{part.slice(2, -2)}</strong>;
      }
      return <span key={index}>{part}</span>;
    });
  };

  const renderedLines = lines.map((line, index) => {
    const trimmedLine = line.trim();
    if (!trimmedLine) return null;

    // Check for bullet points
    if (trimmedLine.startsWith('* ') || trimmedLine.startsWith('- ')) {
      const textContent = trimmedLine.substring(2);
      return (
        <li key={index} className="mb-4 pl-2 leading-relaxed text-slate-700">
           <span className="inline-block w-2 h-2 rounded-full bg-primary-500 mr-3 align-middle mt-[-2px]"></span>
           <span className="align-top">{parseBold(textContent)}</span>
        </li>
      );
    }
    
    // Regular paragraph
    return (
      <p key={index} className="mb-4 text-slate-700 leading-relaxed">
        {parseBold(trimmedLine)}
      </p>
    );
  });

  return (
    <div className={`${fontClass} text-lg`}>
      <ul className="list-none ml-0">
        {renderedLines}
      </ul>
    </div>
  );
};

export default SimpleMarkdownRenderer;