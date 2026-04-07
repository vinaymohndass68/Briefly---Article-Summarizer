export enum SummaryStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export enum TargetLanguage {
  ENGLISH = 'English',
  HINDI = 'Hindi',
  SANSKRIT = 'Sanskrit',
  TAMIL = 'Tamil'
}

export interface SummaryState {
  originalText: string;
  summary: string | null;
  status: SummaryStatus;
  errorMessage: string | null;
}

export interface IconProps {
  className?: string;
  size?: number;
}