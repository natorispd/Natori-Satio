
import React from 'react';
import { ExpressionType } from '../types';
import { EXPRESSIONS } from '../constants';

interface ExpressionSelectorProps {
  selected: ExpressionType;
  customValue: string;
  onSelect: (exp: ExpressionType) => void;
  onCustomChange: (val: string) => void;
}

export const ExpressionSelector: React.FC<ExpressionSelectorProps> = ({
  selected,
  customValue,
  onSelect,
  onCustomChange
}) => {
  return (
    <div className="space-y-4">
      <label className="block text-sm font-bold text-gray-700 mb-2">表情</label>
      <div className="grid grid-cols-4 gap-3">
        {EXPRESSIONS.map((exp) => (
          <button
            key={exp}
            onClick={() => onSelect(exp)}
            className={`flex items-center space-x-2 p-2 rounded-lg border text-sm transition-all ${
              selected === exp
                ? 'bg-indigo-50 border-indigo-600 text-indigo-700 ring-2 ring-indigo-600/20'
                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${selected === exp ? 'border-indigo-600' : 'border-gray-300'}`}>
              {selected === exp && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
            </div>
            <span>{exp}</span>
          </button>
        ))}
      </div>
      {selected === 'カスタム' && (
        <input
          type="text"
          value={customValue}
          onChange={(e) => onCustomChange(e.target.value)}
          placeholder="具体的な表情を指示してください (例: 照れ笑い)"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
        />
      )}
    </div>
  );
};
