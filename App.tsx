import React, { useState, useEffect, useCallback } from 'react';
import { Dice5, RefreshCw, Trophy, BrainCircuit, Sparkles, Users, Globe, BookOpen, Maximize, Minimize } from 'lucide-react';
import Die from './components/Die';
import Scorecard from './components/Scorecard';
import RulesModal from './components/RulesModal';
import { Player, DieState, GamePhase, CategoryType, Language } from './types';
import { MAX_ROLLS, NUM_DICE, calculateTotal, calculatePotentialScore, CATEGORIES_UPPER, CATEGORIES_LOWER, TRANSLATIONS } from './constants';
import { getGeminiAdvice } from './services/geminiService';
import { playRollSound, playLockSound, playScoreSound } from './services/audioService';

const INITIAL_DICE: DieState[] = Array(NUM_DICE).fill(null).map((_, i) => ({
  id: i,
  value: 1,
  isLocked: false,
}));

const generatePlayers = (count: number, t: any): Player[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: `${t.player} ${i + 1}`,
    scores: {},
    totalScore: 0,
    bonus: 0,
  }));
};

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('en');
  const t = TRANSLATIONS[language];

  const [playerCount, setPlayerCount] = useState(3);
  const [players, setPlayers] = useState<Player[]>(() => generatePlayers(3, t));
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [dice, setDice] = useState<DieState[]>(INITIAL_DICE);
  const [rollCount, setRollCount] = useState(0);
  const [gamePhase, setGamePhase] = useState<GamePhase>(GamePhase.ROLLING);
  const [advice, setAdvice] = useState<string>("");
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const [showPlayerSlider, setShowPlayerSlider] = useState(true);
  const [reaction, setReaction] = useState<{emoji: string, id: number} | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const currentPlayer = players[currentPlayerIndex];

  // Reset game when player count changes from slider
  useEffect(() => {
    if (showPlayerSlider) {
      setPlayers(generatePlayers(playerCount, t));
      setCurrentPlayerIndex(0);
      setDice(INITIAL_DICE);
      setRollCount(0);
      setGamePhase(GamePhase.ROLLING);
      setAdvice("");
    }
  }, [playerCount, showPlayerSlider]); // Removed t dependency to avoid reset on lang change if game in progress

  // Update player names when language changes if they are default names
  useEffect(() => {
     setPlayers(prevPlayers => prevPlayers.map((p, i) => {
       // Simple check if name is default "Player X" or "玩家 X"
       if (p.name.startsWith("Player") || p.name.startsWith("玩家")) {
         return { ...p, name: `${t.player} ${i + 1}` };
       }
       return p;
     }));
  }, [language]);

  useEffect(() => {
    const handleFullScreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullScreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullScreenChange);
  }, []);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((e) => {
        console.error(`Error attempting to enable full-screen mode: ${e.message} (${e.name})`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };


  const rollDice = () => {
    if (rollCount >= MAX_ROLLS) return;

    playRollSound(); 

    const newDice = dice.map(die => {
      if (die.isLocked) return die;
      return { ...die, value: Math.ceil(Math.random() * 6) };
    });

    setDice(newDice);
    setRollCount(prev => prev + 1);
    setAdvice("");
  };

  const toggleLock = (id: number) => {
    if (rollCount === 0) return; 
    
    const die = dice.find(d => d.id === id);
    if (die) {
        playLockSound(!die.isLocked); 
    }

    setDice(dice.map(d => d.id === id ? { ...d, isLocked: !d.isLocked } : d));
  };

  const getAdvice = async () => {
    if (rollCount === 0) return;
    
    setIsLoadingAdvice(true);
    const openCategories = [
      ...CATEGORIES_UPPER,
      ...CATEGORIES_LOWER
    ].filter(c => currentPlayer.scores[c] === undefined);

    const adviceText = await getGeminiAdvice(dice, rollCount, openCategories, currentPlayer.name, language);
    setAdvice(adviceText);
    setIsLoadingAdvice(false);
  };

  const handleSelectCategory = (category: CategoryType) => {
    const score = calculatePotentialScore(category, dice);

    if (score > 0) {
        playScoreSound(); 
    }

    if (CATEGORIES_LOWER.includes(category) && score > 0) {
      let emoji = '';
      switch (category) {
        case CategoryType.YAHTZEE:
          emoji = '🤯 👑 🚀'; 
          break;
        case CategoryType.LARGE_STRAIGHT:
          emoji = '🔥 😎 🎸'; 
          break;
        case CategoryType.SMALL_STRAIGHT:
          emoji = '🚂 💨'; 
          break;
        case CategoryType.FULL_HOUSE:
          emoji = '🏠 ✨'; 
          break;
        case CategoryType.FOUR_OF_A_KIND:
          if (score >= 20) emoji = '💣 💥'; 
          break;
        case CategoryType.THREE_OF_A_KIND:
          if (score >= 24) emoji = '🍀'; 
          break;
      }

      if (emoji) {
        setReaction({ emoji, id: Date.now() });
        setTimeout(() => setReaction(null), 3000);
      }
    }

    const updatedPlayers = [...players];
    const player = updatedPlayers[currentPlayerIndex];
    player.scores[category] = score;
    
    const totals = calculateTotal(player.scores);
    player.totalScore = totals.total;
    player.bonus = totals.bonus;

    setPlayers(updatedPlayers);

    if (showPlayerSlider) {
      setShowPlayerSlider(false);
    }

    const allCategoriesFilled = updatedPlayers.every(p => 
      [...CATEGORIES_UPPER, ...CATEGORIES_LOWER].every(c => p.scores[c] !== undefined)
    );

    if (allCategoriesFilled) {
      setGamePhase(GamePhase.GAME_OVER);
    } else {
      const nextIndex = (currentPlayerIndex + 1) % players.length;
      setCurrentPlayerIndex(nextIndex);
      setDice(INITIAL_DICE);
      setRollCount(0);
      setAdvice("");
    }
  };

  const resetGame = () => {
    setPlayers(generatePlayers(playerCount, t));
    setCurrentPlayerIndex(0);
    setDice(INITIAL_DICE);
    setRollCount(0);
    setGamePhase(GamePhase.ROLLING);
    setAdvice("");
    setShowPlayerSlider(true); 
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'zh' : 'en');
  };

  return (
    <div className="min-h-screen bg-game-bg text-white font-sans relative overflow-hidden">
      
      {showRules && <RulesModal language={language} onClose={() => setShowRules(false)} />}

      {/* Reaction Overlay */}
      {reaction && (
        <div className="fixed inset-0 pointer-events-none flex items-center justify-center z-50">
          <div key={reaction.id} className="text-8xl md:text-9xl filter drop-shadow-2xl animate-bounce">
            {reaction.emoji}
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-game-accent p-2 rounded-lg shadow-lg shadow-game-accent/20">
              <Dice5 className="w-8 h-8 text-game-bg" />
            </div>
            <h1 className="text-2xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              {t.title} <span className="text-game-accent">{t.aiFeature}</span>
            </h1>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-xs font-semibold transition-colors border border-gray-700"
            >
              <Globe className="w-4 h-4 text-game-accent" />
              {language === 'en' ? '中文' : 'English'}
            </button>
            
            <button
              onClick={toggleFullScreen}
              className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-xs font-semibold transition-colors border border-gray-700"
              title={isFullScreen ? t.exitFullScreen : t.fullScreen}
            >
              {isFullScreen ? <Minimize className="w-4 h-4 text-game-accent" /> : <Maximize className="w-4 h-4 text-game-accent" />}
              <span className="hidden sm:inline">{isFullScreen ? t.exitFullScreen : t.fullScreen}</span>
            </button>

            <button
              onClick={() => setShowRules(true)}
              className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-xs font-semibold transition-colors border border-gray-700"
            >
              <BookOpen className="w-4 h-4 text-game-gold" />
              {t.rules}
            </button>

            <button 
              onClick={resetGame}
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-full text-sm font-semibold transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              {t.newGame}
            </button>
          </div>
        </header>

        {showPlayerSlider && (
          <div className="mb-8 bg-game-panel p-6 rounded-xl border border-gray-700/50 shadow-xl max-w-md mx-auto animate-fade-in">
             <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-game-accent font-semibold">
                   <Users className="w-5 h-5" />
                   <span>{t.players}</span>
                </div>
                <span className="text-2xl font-bold bg-gray-800 px-4 py-1 rounded-lg text-white min-w-[3rem] text-center">
                  {playerCount}
                </span>
             </div>
             <input 
               type="range" 
               min="1" 
               max="6" 
               value={playerCount} 
               onChange={(e) => setPlayerCount(parseInt(e.target.value))}
               className="w-full h-3 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-game-accent hover:accent-game-accent/80"
             />
             <p className="text-center text-xs text-gray-500 mt-3">
               {t.sliderText}
             </p>
          </div>
        )}

        {gamePhase === GamePhase.GAME_OVER ? (
          <div className="max-w-2xl mx-auto bg-game-panel p-8 rounded-2xl shadow-2xl border border-game-gold/20 text-center animate-fade-in">
            <Trophy className="w-20 h-20 text-game-gold mx-auto mb-6 animate-bounce" />
            <h2 className="text-4xl font-bold text-white mb-2">{t.gameOver}</h2>
            <p className="text-gray-400 mb-8">{t.finalScores}</p>
            
            <div className="space-y-4 mb-8">
              {[...players].sort((a, b) => b.totalScore - a.totalScore).map((p, i) => (
                <div key={p.id} className={`flex items-center justify-between p-4 rounded-xl ${i === 0 ? 'bg-game-gold/10 border border-game-gold/50' : 'bg-gray-800'}`}>
                  <div className="flex items-center gap-3">
                    <span className={`font-bold text-xl w-8 ${i === 0 ? 'text-game-gold' : 'text-gray-500'}`}>#{i + 1}</span>
                    <span className="font-semibold text-lg">{p.name}</span>
                  </div>
                  <span className="font-mono text-2xl font-bold">{p.totalScore}</span>
                </div>
              ))}
            </div>
            
            <button 
              onClick={resetGame}
              className="px-8 py-3 bg-game-accent text-game-bg font-bold rounded-xl hover:bg-game-accent/90 transition-transform hover:scale-105 shadow-lg shadow-game-accent/25"
            >
              {t.playAgain}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Game Controls */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Dice Section */}
              <div className="bg-game-panel p-6 rounded-2xl shadow-xl border border-gray-700/50">
                <div className="flex justify-between items-center mb-4">
                  <div className="text-gray-400 text-sm font-medium">
                    {t.currentTurn} <span className="text-white font-bold text-lg ml-1">{currentPlayer.name}</span>
                  </div>
                  <div className="bg-gray-800 px-3 py-1 rounded-full text-xs font-bold text-game-accent">
                    {t.roll} {rollCount} / {MAX_ROLLS}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6 justify-items-center">
                  {dice.map((die) => (
                    <div key={die.id} className={dice.length > 3 && die.id >= 3 ? "col-span-1 lg:col-auto" : ""}>
                       <Die 
                        value={die.value} 
                        isLocked={die.isLocked} 
                        onClick={() => toggleLock(die.id)}
                        rolling={false} 
                        heldLabel={t.locked}
                      />
                    </div>
                  ))}
                </div>

                <button
                  onClick={rollDice}
                  disabled={rollCount >= MAX_ROLLS}
                  className={`
                    w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all transform active:scale-95 flex items-center justify-center gap-2
                    ${rollCount >= MAX_ROLLS 
                      ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                      : 'bg-game-accent text-game-bg hover:bg-game-accent/90 hover:shadow-game-accent/25'}
                  `}
                >
                  <Dice5 className={rollCount >= MAX_ROLLS ? "opacity-50" : "animate-pulse"} />
                  {rollCount === 0 ? t.rollDice : rollCount >= MAX_ROLLS ? t.selectScore : t.rollAgain}
                </button>
              </div>

              {/* AI Advisor */}
              <div className="bg-game-panel p-6 rounded-2xl shadow-xl border border-indigo-500/20 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                  <Sparkles className="w-24 h-24 text-indigo-400" />
                </div>
                
                <div className="flex items-center gap-2 mb-4 text-indigo-400">
                  <BrainCircuit className="w-5 h-5" />
                  <h3 className="font-bold uppercase tracking-wider text-xs">{t.geminiCoach}</h3>
                </div>

                <div className="min-h-[100px] bg-gray-900/50 rounded-xl p-4 text-sm text-gray-300 leading-relaxed border border-gray-700/50">
                  {isLoadingAdvice ? (
                    <div className="flex items-center justify-center h-full gap-2 text-gray-500">
                      <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      <span className="ml-2 text-xs">{t.geminiLoading}</span>
                    </div>
                  ) : advice ? (
                     advice
                  ) : (
                    <span className="text-gray-500 italic text-center block mt-4">
                      {t.geminiPlaceholder}
                    </span>
                  )}
                </div>

                <button
                  onClick={getAdvice}
                  disabled={rollCount === 0 || isLoadingAdvice}
                  className="mt-4 w-full py-2 border border-indigo-500/50 text-indigo-300 rounded-lg hover:bg-indigo-500/10 transition-colors text-xs font-semibold uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {t.askGemini}
                </button>
              </div>
            </div>

            {/* Right Column: Scorecard */}
            <div className="lg:col-span-8">
              <Scorecard 
                players={players}
                currentPlayerId={currentPlayer.id}
                dice={dice}
                rollCount={rollCount}
                onSelectCategory={handleSelectCategory}
                language={language}
              />
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default App;
