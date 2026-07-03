import React from 'react';
import { X, Trophy, Dices, BookOpen } from 'lucide-react';
import { TRANSLATIONS } from '../constants';
import { Language } from '../types';

interface RulesModalProps {
  language: Language;
  onClose: () => void;
}

const RulesModal: React.FC<RulesModalProps> = ({ language, onClose }) => {
  const t = TRANSLATIONS[language];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-game-panel w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-700 flex flex-col max-h-[90vh] overflow-hidden relative">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-gray-800/50">
          <div className="flex items-center gap-3">
            <div className="bg-game-accent/20 p-2 rounded-lg">
              <BookOpen className="w-6 h-6 text-game-accent" />
            </div>
            <h2 className="text-2xl font-bold text-white">{t.rulesTitle}</h2>
          </div>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-white hover:bg-white/10 p-2 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 text-gray-300">
          
          <section>
            <div className="flex items-center gap-2 mb-3 text-game-gold">
              <Trophy className="w-5 h-5" />
              <h3 className="font-bold text-lg uppercase tracking-wide">{t.rulesObjective}</h3>
            </div>
            <p className="bg-gray-900/50 p-4 rounded-xl border border-gray-700/50 leading-relaxed">
              {t.rulesObjectiveText}
            </p>
          </section>

          <section>
            <div className="flex items-center gap-2 mb-3 text-game-accent">
              <Dices className="w-5 h-5" />
              <h3 className="font-bold text-lg uppercase tracking-wide">{t.rulesGameplay}</h3>
            </div>
            <p className="bg-gray-900/50 p-4 rounded-xl border border-gray-700/50 leading-relaxed">
              {t.rulesGameplayText}
            </p>
          </section>

          <section>
            <h3 className="font-bold text-lg uppercase tracking-wide mb-3 text-white border-l-4 border-game-success pl-3">
              {t.rulesCategories}
            </h3>
            <div className="space-y-3">
              <div className="bg-gray-800 p-4 rounded-lg">
                <span className="text-game-success font-bold block mb-1">{t.upperSection}</span>
                {t.rulesUpperText}
              </div>
              <div className="bg-gray-800 p-4 rounded-lg">
                <span className="text-game-danger font-bold block mb-1">{t.lowerSection}</span>
                {t.rulesLowerText}
              </div>
            </div>
          </section>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-700 bg-gray-800/50 flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-semibold transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RulesModal;
