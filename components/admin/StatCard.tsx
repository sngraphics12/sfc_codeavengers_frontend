import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  // Fix: Made the `icon` prop type more specific to ensure it can accept a `className` prop.
  // This resolves the TypeScript error with `React.cloneElement` below.
  icon: React.ReactElement<{ className?: string }>;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, color }) => {
  return (
    <div className="bg-surface p-6 rounded-lg shadow-lg flex items-center">
        <div className={`p-3 rounded-full mr-4`} style={{ backgroundColor: `${color}20`, color: color }}>
            {React.cloneElement(icon, { className: 'h-7 w-7' })}
        </div>
      <div>
        <p className="text-sm font-medium text-text-secondary">{title}</p>
        <p className="text-3xl font-bold text-text-primary">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
