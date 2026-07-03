import { CategoryType, DieState, Scores, Language } from './types';

export const MAX_ROLLS = 3;
export const NUM_DICE = 5;

export const CATEGORIES_UPPER = [
  CategoryType.ONES,
  CategoryType.TWOS,
  CategoryType.THREES,
  CategoryType.FOURS,
  CategoryType.FIVES,
  CategoryType.SIXES,
];

export const CATEGORIES_LOWER = [
  CategoryType.THREE_OF_A_KIND,
  CategoryType.FOUR_OF_A_KIND,
  CategoryType.FULL_HOUSE,
  CategoryType.SMALL_STRAIGHT,
  CategoryType.LARGE_STRAIGHT,
  CategoryType.YAHTZEE,
  CategoryType.CHANCE,
];

export const TRANSLATIONS = {
  en: {
    title: 'Yahtzee Trio',
    aiFeature: '+ AI',
    newGame: 'New Game',
    rules: 'Rules',
    players: 'Number of Players',
    player: 'Player',
    sliderText: 'Adjust players before starting. Slider disappears after first score.',
    gameOver: 'Game Over!',
    finalScores: 'Final Scores',
    playAgain: 'Play Again',
    currentTurn: 'Current Turn:',
    roll: 'Roll',
    rollDice: 'Roll Dice',
    rollAgain: 'Roll Again',
    selectScore: 'Select Score',
    geminiCoach: 'Gemini Strategy Coach',
    askGemini: 'Ask Gemini',
    geminiPlaceholder: '"Roll the dice and I\'ll analyze your odds..."',
    geminiLoading: 'Thinking...',
    total: 'TOTAL',
    upperSection: 'Upper Section',
    lowerSection: 'Lower Section',
    subtotal: 'Subtotal',
    bonus: 'Bonus (63+)',
    category: 'Category',
    locked: 'HELD',
    bonusEarned: 'Bonus',
    rulesTitle: 'How to Play',
    rulesObjective: 'Objective',
    rulesObjectiveText: 'Roll dice to score points in specific categories. The player with the highest total score wins.',
    rulesGameplay: 'Gameplay',
    rulesGameplayText: 'On your turn, roll the dice up to 3 times. You can hold any dice you want to keep between rolls. After 3 rolls (or sooner), you must choose a category to score.',
    rulesCategories: 'Categories',
    rulesUpperText: 'Upper Section: Sum of specific numbers (Ones through Sixes). Bonus of 35 points if subtotal is 63+.',
    rulesLowerText: 'Lower Section: Poker-style combinations (Full House, Straights, etc).',
    close: 'Close',
    fullScreen: 'Full Screen',
    exitFullScreen: 'Exit Full Screen',
  },
  zh: {
    title: '三人快艇骰子',
    aiFeature: '+ AI',
    newGame: '新游戏',
    rules: '规则',
    players: '玩家人数',
    player: '玩家',
    sliderText: '请在开始前调整玩家人数。得分后滑块将消失。',
    gameOver: '游戏结束！',
    finalScores: '最终得分',
    playAgain: '再玩一次',
    currentTurn: '当前回合:',
    roll: '投掷',
    rollDice: '掷骰子',
    rollAgain: '再次掷骰',
    selectScore: '选择得分',
    geminiCoach: 'Gemini 策略教练',
    askGemini: '询问 Gemini',
    geminiPlaceholder: '"掷出骰子，我来帮你分析..."',
    geminiLoading: '思考中...',
    total: '总分',
    upperSection: '上半区',
    lowerSection: '下半区',
    subtotal: '小计',
    bonus: '奖励分 (63+)',
    category: '分类',
    locked: '保留',
    bonusEarned: '奖励',
    rulesTitle: '游戏规则',
    rulesObjective: '目标',
    rulesObjectiveText: '通过掷骰子在特定分类中得分。总分最高的玩家获胜。',
    rulesGameplay: '玩法',
    rulesGameplayText: '每回合最多可掷 3 次骰子。你可以在投掷之间保留任意骰子。3 次投掷后（或更早），必须选择一个分类进行得分。',
    rulesCategories: '分类详情',
    rulesUpperText: '上半区：特定数字的总和（一点到六点）。如果上半区总分达到 63 分以上，额外获得 35 分奖励。',
    rulesLowerText: '下半区：扑克牌型组合（葫芦、顺子、快艇等）。',
    close: '关闭',
    fullScreen: '全屏',
    exitFullScreen: '退出全屏',
  }
};

export const CATEGORY_NAMES: Record<Language, Record<CategoryType, string>> = {
  en: {
    [CategoryType.ONES]: 'Ones',
    [CategoryType.TWOS]: 'Twos',
    [CategoryType.THREES]: 'Threes',
    [CategoryType.FOURS]: 'Fours',
    [CategoryType.FIVES]: 'Fives',
    [CategoryType.SIXES]: 'Sixes',
    [CategoryType.THREE_OF_A_KIND]: '3 of a Kind',
    [CategoryType.FOUR_OF_A_KIND]: '4 of a Kind',
    [CategoryType.FULL_HOUSE]: 'Full House',
    [CategoryType.SMALL_STRAIGHT]: 'Small Straight',
    [CategoryType.LARGE_STRAIGHT]: 'Large Straight',
    [CategoryType.YAHTZEE]: 'Yahtzee',
    [CategoryType.CHANCE]: 'Chance',
  },
  zh: {
    [CategoryType.ONES]: '一点',
    [CategoryType.TWOS]: '二点',
    [CategoryType.THREES]: '三点',
    [CategoryType.FOURS]: '四点',
    [CategoryType.FIVES]: '五点',
    [CategoryType.SIXES]: '六点',
    [CategoryType.THREE_OF_A_KIND]: '三条',
    [CategoryType.FOUR_OF_A_KIND]: '四条',
    [CategoryType.FULL_HOUSE]: '葫芦',
    [CategoryType.SMALL_STRAIGHT]: '小顺',
    [CategoryType.LARGE_STRAIGHT]: '大顺',
    [CategoryType.YAHTZEE]: '快艇',
    [CategoryType.CHANCE]: '机会',
  }
};

export const calculatePotentialScore = (category: CategoryType, dice: DieState[]): number => {
  const values = dice.map(d => d.value);
  const sum = values.reduce((a, b) => a + b, 0);
  const counts = new Array(7).fill(0);
  values.forEach(v => counts[v]++);

  switch (category) {
    case CategoryType.ONES: return counts[1] * 1;
    case CategoryType.TWOS: return counts[2] * 2;
    case CategoryType.THREES: return counts[3] * 3;
    case CategoryType.FOURS: return counts[4] * 4;
    case CategoryType.FIVES: return counts[5] * 5;
    case CategoryType.SIXES: return counts[6] * 6;
    
    case CategoryType.THREE_OF_A_KIND:
      return counts.some(c => c >= 3) ? sum : 0;
      
    case CategoryType.FOUR_OF_A_KIND:
      return counts.some(c => c >= 4) ? sum : 0;
      
    case CategoryType.FULL_HOUSE: {
      const has3 = counts.some(c => c === 3);
      const has2 = counts.some(c => c === 2);
      const has5 = counts.some(c => c === 5); // 5 of a kind is also a full house technically in some rules, or treated as Yahtzee. Standard Yahtzee rules say 5 of a kind counts as Full House (25) if chosen.
      return (has3 && has2) || has5 ? 25 : 0;
    }

    case CategoryType.SMALL_STRAIGHT: {
      // Check for sequence of 4
      const uniqueSorted = Array.from(new Set(values)).sort((a, b) => a - b);
      let streak = 1;
      let maxStreak = 1;
      for (let i = 0; i < uniqueSorted.length - 1; i++) {
        if (uniqueSorted[i + 1] === uniqueSorted[i] + 1) {
          streak++;
        } else {
          streak = 1;
        }
        maxStreak = Math.max(maxStreak, streak);
      }
      return maxStreak >= 4 ? 30 : 0;
    }

    case CategoryType.LARGE_STRAIGHT: {
      // Check for sequence of 5
      const uniqueSorted = Array.from(new Set(values)).sort((a, b) => a - b);
      let streak = 1;
      let maxStreak = 1;
      for (let i = 0; i < uniqueSorted.length - 1; i++) {
        if (uniqueSorted[i + 1] === uniqueSorted[i] + 1) {
          streak++;
        } else {
          streak = 1;
        }
        maxStreak = Math.max(maxStreak, streak);
      }
      return maxStreak >= 5 ? 40 : 0;
    }

    case CategoryType.YAHTZEE:
      return counts.some(c => c === 5) ? 50 : 0;

    case CategoryType.CHANCE:
      return sum;

    default:
      return 0;
  }
};

export const calculateTotal = (scores: Scores): { upper: number, bonus: number, lower: number, total: number } => {
  let upper = 0;
  CATEGORIES_UPPER.forEach(c => {
    if (scores[c] !== undefined) upper += scores[c]!;
  });

  const bonus = upper >= 63 ? 35 : 0;

  let lower = 0;
  CATEGORIES_LOWER.forEach(c => {
    if (scores[c] !== undefined) lower += scores[c]!;
  });

  return { upper, bonus, lower, total: upper + bonus + lower };
};
