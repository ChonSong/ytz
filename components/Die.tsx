import React from 'react';

interface DieProps {
  value: number;
  isLocked: boolean;
  onClick: () => void;
  rolling: boolean;
  heldLabel: string;
}

const Die: React.FC<DieProps> = ({ value, isLocked, onClick, rolling, heldLabel }) => {
  
  // Dot positions for each value 1-6
  const getDots = () => {
    // 3x3 grid for standard die faces
    const p: Record<number, number[][]> = {
      1: [[2,2]],
      2: [[1,1], [3,3]],
      3: [[1,1], [2,2], [3,3]],
      4: [[1,1], [1,3], [3,1], [3,3]],
      5: [[1,1], [1,3], [2,2], [3,1], [3,3]],
      6: [[1,1], [1,3], [2,1], [2,3], [3,1], [3,3]]
    };

    const coords = p[value] || [];
    
    return coords.map((c, i) => (
      <div 
        key={i} 
        className="bg-game-bg rounded-full w-2.5 h-2.5 lg:w-3 lg:h-3 shadow-inner"
        style={{ gridColumn: c[1], gridRow: c[0] }}
      />
    ));
  };

  return (
    <button
      onClick={onClick}
      className={`
        relative w-16 h-16 lg:w-20 lg:h-20 rounded-xl shadow-lg flex items-center justify-center
        transition-all duration-300 ease-out transform
        ${rolling ? 'animate-spin' : ''}
        ${isLocked 
          ? 'bg-game-accent ring-4 ring-game-accent/50 translate-y-2' 
          : 'bg-white hover:-translate-y-1 active:scale-95'}
      `}
    >
      <div className="grid grid-cols-3 grid-rows-3 gap-1 w-full h-full p-2 lg:p-3">
        {getDots()}
      </div>
      {isLocked && (
        <div className="absolute -top-2 -right-2 bg-game-gold text-game-bg text-xs font-bold px-2 py-0.5 rounded-full shadow-md whitespace-nowrap">
          {heldLabel}
        </div>
      )}
    </button>
  );
};

export default Die;
