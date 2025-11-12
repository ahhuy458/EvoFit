import React from 'react';

interface ProgressBarProps {
  value: number;
  color: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ value, color }) => {
  const clampedValue = Math.min(Math.max(value, 0), 100);

  return (
    <div className="w-full bg-brand-dark-medium rounded-full h-2">
      <div
        className={`${color} h-2 rounded-full transition-all duration-500 ease-out`}
        style={{ width: `${clampedValue}%` }}
      ></div>
    </div>
  );
};

export default ProgressBar;
