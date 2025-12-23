
export interface LullabyScene {
  id: number;
  title: string;
  visualIdea: string;
  prompt: string;
  videoUrl?: string;
  status: 'idle' | 'generating' | 'completed' | 'error';
  error?: string;
}

export enum GenerationResolution {
  P720 = '720p',
  P1080 = '1080p'
}

export enum GenerationAspectRatio {
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16'
}
