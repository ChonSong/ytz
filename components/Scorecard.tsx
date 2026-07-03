import React from 'react';
import { Player, CategoryType, DieState, Language } from '../types';
import { CATEGORIES_UPPER, CATEGORIES_LOWER, calculatePotentialScore, TRANSLATIONS, CATEGORY_NAMES } from '../constants';

interface ScorecardProps {
  players: Player[];
  currentPlayerId: number;
  dice: DieState[];
  rollCount: number;
  onSelectCategory: (category: CategoryType) => void;
  language: Language;
}

const Scorecard: React.FC<ScorecardProps> = ({ 
  players, 
  currentPlayerId, 
  dice, 
  rollCount,
  onSelectCategory,
  language
}) => {
  const t = TRANSLATIONS[language];
  const catNames = CATEGORY_NAMES[language];

  const isMyTurn = (playerId: number) => playerId === currentPlayerId;

  // Dynamic grid style based on player count
  // Fixed width for Label (140px), rest split equally with min 60px
  const gridStyle = {
    gridTemplateColumns: `140px repeat(${players.length}, minmax(60px, 1fr))`,
    minWidth: `${140 + (players.length * 70)}px` // Ensure scrolling happens if too wide
  };

  const renderRow = (category: CategoryType) => {
    const isLower = CATEGORIES_LOWER.includes(category);
    const label = catNames[category];

    return (
      <div key={category} className="grid gap-2 py-2 border-b border-gray-700/50 hover:bg-white/5 transition-colors" style={gridStyle}>
        <div className="flex items-center text-sm font-medium text-gray-300 pl-2">
          {label}
        </div>
        {players.map((player) => {
          const hasScore = player.scores[category] !== undefined;
          const score = player.scores[category];
          const active = isMyTurn(player.id);
          
          // Calculate potential if it's my turn and not scored yet
          let potential = null;
          if (active && !hasScore && rollCount > 0) {
             potential = calculatePotentialScore(category, dice);
          }

          return (
            <button
              key={player.id}
              disabled={!active || hasScore || rollCount === 0}
              onClick={() => onSelectCategory(category)}
              className={`
                flex items-center justify-center rounded md:px-2 py-1 text-sm transition-all duration-200
                ${hasScore ? 'text-white font-bold' : 'text-gray-500'}
                ${active && !hasScore && rollCount > 0 ? 'bg-white/5 cursor-pointer hover:bg-white/10' : ''}
                ${!active && !hasScore ? 'opacity-30 cursor-default' : ''}
              `}
            >
              {hasScore ? (
                score
              ) : (
                potential !== null ? (
                  <span className={`
                    font-bold transition-transform duration-300
                    ${isLower 
                      ? 'text-game-danger text-lg md:text-xl scale-110 animate-pulse drop-shadow-md' 
                      : 'text-game-accent opacity-80'}
                  `}>
                    {potential}
                  </span>
                ) : (
                  '-'
                )
              )}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="w-full bg-game-panel rounded-xl shadow-2xl overflow-x-auto border border-gray-700 scrollbar-thin scrollbar-thumb-gray-600">
      {/* Header */}
      <div className="grid gap-2 bg-gray-800/80 p-3 text-center font-bold text-white text-sm md:text-base" style={gridStyle}>
        <div className="text-left pl-2">{t.category}</div>
        {players.map((p) => (
          <div key={p.id} className={`flex flex-col items-center justify-center ${isMyTurn(p.id) ? 'text-game-accent' : 'text-gray-400'}`}>
             <span className="truncate w-full">{p.name}</span>
             {isMyTurn(p.id) && <div className="w-2 h-2 bg-game-accent rounded-full mt-1 animate-pulse" />}
          </div>
        ))}
      </div>

      {/* Upper Section */}
      <div className="p-2">
        <div className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2 pl-2">{t.upperSection}</div>
        {CATEGORIES_UPPER.map(cat => renderRow(cat))}
        
        {/* Subtotal & Bonus */}
        <div className="grid gap-2 py-2 bg-gray-900/30 mt-2 rounded" style={gridStyle}>
          <div className="pl-2 text-sm text-gray-400 self-center">{t.subtotal}</div>
          {players.map(p => {
             const upperSum = CATEGORIES_UPPER.reduce((acc, cat) => acc + (p.scores[cat] || 0), 0);
             return <div key={p.id} className="text-center text-gray-300 text-sm">{upperSum}</div>
          })}
        </div>
        <div className="grid gap-2 py-2 bg-gray-900/30 rounded" style={gridStyle}>
            <div className="pl-2 text-xs text-gray-400 self-center">{t.bonus}</div>
             {players.map(p => {
                 const upperSum = CATEGORIES_UPPER.reduce((acc, cat) => acc + (p.scores[cat] || 0), 0);
                 const bonus = upperSum >= 63 ? 35 : 0;
                 return <div key={p.id} className={`text-center text-sm ${bonus > 0 ? 'text-game-gold' : 'text-gray-600'}`}>{bonus}</div>
            })}
        </div>
      </div>

      {/* Lower Section */}
      <div className="p-2 border-t border-gray-700">
         <div className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2 pl-2 text-game-danger/80">{t.lowerSection}</div>
         {CATEGORIES_LOWER.map(cat => renderRow(cat))}
      </div>

      {/* Grand Total */}
      <div className="grid gap-2 bg-game-accent/10 p-4 border-t border-game-accent/20" style={gridStyle}>
        <div className="pl-2 font-bold text-white self-center">{t.total}</div>
        {players.map(p => (
          <div key={p.id} className="text-center font-black text-xl text-game-accent">
            {p.totalScore}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Scorecard;
