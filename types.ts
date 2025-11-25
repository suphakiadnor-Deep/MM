import React from 'react';

export enum GameMode {
  FALLACY_DETECTIVE = 'FALLACY_DETECTIVE',
  INFERENCE_ENGINE = 'INFERENCE_ENGINE',
  DEBATE_DOJO = 'DEBATE_DOJO',
  NONE = 'NONE'
}

export interface QuizQuestion {
  scenario: string;
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  fallacyType?: string; // Optional, for Fallacy mode
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

export interface UserStats {
  streak: number;
  points: number;
  fallaciesIdentified: number;
  inferencesSolved: number;
}

export interface NavItem {
  label: string;
  icon: React.ReactNode;
  id: string;
}