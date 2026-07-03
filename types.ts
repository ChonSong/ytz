export enum CategoryType {
  ONES = 'Ones',
  TWOS = 'Twos',
  THREES = 'Threes',
  FOURS = 'Fours',
  FIVES = 'Fives',
  SIXES = 'Sixes',
  THREE_OF_A_KIND = '3 of a Kind',
  FOUR_OF_A_KIND = '4 of a Kind',
  FULL_HOUSE = 'Full House',
  SMALL_STRAIGHT = 'Small Straight',
  LARGE_STRAIGHT = 'Large Straight',
  YAHTZEE = 'Yahtzee',
  CHANCE = 'Chance',
}

export interface DieState {
  id: number;
  value: number;
  isLocked: boolean;
}

export type Scores = {
  [key in CategoryType]?: number;
};

export interface Player {
  id: number;
  name: string;
  scores: Scores;
  totalScore: number;
  bonus: number; // 0 or 35
}

export enum GamePhase {
  ROLLING = 'ROLLING',
  SCORING = 'SCORING', // Actually same as rolling, but waiting for user to pick score
  GAME_OVER = 'GAME_OVER',
}

export interface GeminiAdvice {
  text: string;
  timestamp: number;
}

export type Language = 'en' | 'zh';
