// src/components/SequenceMinigame.tsx
import React, { useState, useEffect, useCallback } from 'react';

interface SequenceMinigameProps {
  onSuccess: () => void;
  onFailure: () => void;
  onClose: () => void;
}

const ARROW_MAP: { [key: string]: string } = {
  ArrowUp: '↑',
  ArrowDown: '↓',
  ArrowLeft: '←',
  ArrowRight: '→',
};

const generateSequence = (length = 4) => {
  const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  return Array.from({ length }, () => arrows[Math.floor(Math.random() * arrows.length)]);
};

const SequenceMinigame: React.FC<SequenceMinigameProps> = ({ onSuccess, onFailure, onClose }) => {
  const [sequence, setSequence] = useState<string[]>([]);
  const [userInput, setUserInput] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(5);

  useEffect(() => {
    setSequence(generateSequence());
  }, []);

  useEffect(() => {
    if (timeLeft === 0) {
      onFailure();
      return;
    }
    const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, onFailure]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (ARROW_MAP[e.key]) {
      e.preventDefault();
      const newUserInput = [...userInput, e.key];
      setUserInput(newUserInput);

      if (newUserInput[newUserInput.length - 1] !== sequence[newUserInput.length - 1]) {
        onFailure();
        return;
      }

      if (newUserInput.length === sequence.length) {
        onSuccess();
      }
    }
  }, [userInput, sequence, onSuccess, onFailure]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-gray-800 border-2 border-yellow-500 rounded-lg p-6 text-center">
        <h2 className="text-xl font-bold mb-4 text-yellow-400">Ataque Crítico: Sequence Breaker</h2>
        <p className="mb-4">Repita a sequência usando as setas do teclado:</p>
        
        <div className="flex justify-center gap-4 mb-4">
          {sequence.map((arrow, index) => (
            <div 
              key={index} 
              className={`w-12 h-12 rounded bg-gray-700 flex items-center justify-center text-3xl font-bold
                ${index < userInput.length ? 
                  (userInput[index] === arrow ? 'text-green-500' : 'text-red-500') 
                  : 'text-white'
                }`}
            >
              {ARROW_MAP[arrow]}
            </div>
          ))}
        </div>

        <div className="text-lg font-bold mb-4">Tempo Restante: <span className="text-yellow-400">{timeLeft}s</span></div>

        <button onClick={onClose} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">
          Cancelar
        </button>
      </div>
    </div>
  );
};

export default SequenceMinigame;
