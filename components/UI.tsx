import React, { useState, useId } from 'react';
import { LucideIcon, ChevronDown, X } from 'lucide-react';

// --- Card ---
export const Card: React.FC<{ children: React.ReactNode; className?: string; title?: string; action?: React.ReactNode; noPadding?: boolean }> = ({ children, className = '', title, action, noPadding = false }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
    {(title || action) && (
      <div className="px-6 py-4 border-b border-gray-50 flex justify-between items-center bg-white">
        {title && <h3 className="font-bold text-gray-800 text-lg">{title}</h3>}
        {action && <div>{action}</div>}
      </div>
    )}
    <div className={noPadding ? '' : "p-6"}>{children}</div>
  </div>
);

// --- Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'white' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  icon?: LucideIcon;
}

export const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', size = 'md', icon: Icon, className = '', ...props }) => {
  const base = "inline-flex items-center justify-center font-medium transition-all duration-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed active:scale-95";
  
  const variants = {
    primary: "bg-brand-pink hover:bg-fuchsia-600 text-white focus:ring-fuchsia-500 shadow-lg shadow-fuchsia-200 hover:shadow-fuchsia-300",
    secondary: "bg-brand-purple hover:bg-pink-600 text-white focus:ring-pink-400",
    outline: "border border-gray-200 text-gray-600 hover:border-brand-pink hover:text-brand-pink bg-white",
    danger: "bg-red-500 hover:bg-red-600 text-white focus:ring-red-500",
    ghost: "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
    white: "bg-white text-gray-700 hover:bg-gray-50 border border-gray-200",
    dark: "bg-gray-800 text-white hover:bg-gray-900"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
    xl: "px-8 py-4 text-lg font-semibold"
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {Icon && <Icon size={size === 'sm' ? 14 : size === 'lg' || size === 'xl' ? 18 : 16} className={children ? "mr-2" : ""} aria-hidden="true" />}
      {children}
    </button>
  );
};

// --- Input ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  suffix?: React.ReactNode;
  icon?: LucideIcon;
}

export const Input: React.FC<InputProps> = ({ label, error, suffix, icon: Icon, className = '', id, ...props }) => {
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="w-full">
      {label && <label htmlFor={inputId} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
            <Icon size={18} aria-hidden="true" />
          </div>
        )}
        <input
          id={inputId}
          className={`w-full ${Icon ? 'pl-10' : 'px-4'} py-2.5 rounded-lg border bg-gray-50/50 text-gray-900 placeholder-gray-500 ${error ? 'border-red-500 focus:ring-red-200' : 'border-gray-200 focus:border-brand-pink focus:ring-fuchsia-100'} focus:bg-white focus:outline-none focus:ring-4 transition-all duration-200 ${suffix ? 'pr-10' : ''} ${className}`}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
        {suffix && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 flex items-center">
            {suffix}
          </div>
        )}
      </div>
      {error && <p id={errorId} className="mt-1 text-xs text-red-500" role="alert">{error}</p>}
    </div>
  );
};

// --- Select ---
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    options: { value: string | number; label: string }[];
}

export const Select: React.FC<SelectProps> = ({ label, options, className = '', ...props }) => {
    return (
        <div className="w-full">
            {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}
            <div className="relative">
                <select 
                    className={`w-full appearance-none px-4 py-2.5 rounded-lg border bg-gray-50/50 text-gray-900 border-gray-200 focus:bg-white focus:border-brand-pink focus:ring-4 focus:ring-fuchsia-100 focus:outline-none transition-all duration-200 ${className}`}
                    {...props}
                >
                    {options.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </select>
                <ChevronDown size={16} className="absolute right-3 top-3 text-gray-500 pointer-events-none" />
            </div>
        </div>
    )
}


// --- Badge ---
export const Badge: React.FC<{ children: React.ReactNode; color?: 'green' | 'blue' | 'red' | 'yellow' | 'gray' | 'pink' }> = ({ children, color = 'gray' }) => {
  const colors = {
    green: 'bg-green-50 text-green-700 border border-green-100',
    blue: 'bg-blue-50 text-blue-700 border border-blue-100',
    red: 'bg-red-50 text-red-700 border border-red-100',
    yellow: 'bg-yellow-50 text-yellow-700 border border-yellow-100',
    gray: 'bg-gray-50 text-gray-700 border border-gray-100',
    pink: 'bg-pink-50 text-brand-pink border border-pink-100',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[color]}`}>
      {children}
    </span>
  );
};

// --- Stat Card (Redesigned) ---
export const StatCard: React.FC<{ title: string; value: string | number; icon: LucideIcon; color: string; trend?: string; subtitle?: string }> = ({ title, value, icon: Icon, color, trend, subtitle }) => {
  const getBgClass = (colorClass: string) => {
     if (colorClass.includes('green')) return 'bg-green-500';
     if (colorClass.includes('blue')) return 'bg-blue-500';
     if (colorClass.includes('purple')) return 'bg-purple-500';
     if (colorClass.includes('pink')) return 'bg-pink-500';
     if (colorClass.includes('red')) return 'bg-red-500';
     if (colorClass.includes('yellow')) return 'bg-yellow-500';
     return 'bg-gray-500';
  };

  const bgClass = getBgClass(color);

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-start space-x-4 hover:shadow-md transition-shadow">
      <div className={`p-3 rounded-full ${bgClass} text-white shadow-md`}>
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
        <h4 className="text-2xl font-bold text-gray-800">{value}</h4>
        {trend && <p className="text-xs font-medium mt-1 flex items-center text-gray-400">
          <span className="text-green-500 mr-1">{trend}</span> vs last month
        </p>}
      </div>
    </div>
  );
};

// --- Accordion ---
export const Accordion: React.FC<{ title: string; children: React.ReactNode; isOpen?: boolean }> = ({ title, children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const buttonId = useId();
  const contentId = useId();

  return (
    <div className="border-b border-gray-100">
      <button
        id={buttonId}
        className="w-full py-4 flex justify-between items-center text-left focus:outline-none focus:ring-2 focus:ring-brand-pink/20 rounded-lg group px-2 -mx-2"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls={contentId}
      >
        <span className={`font-medium text-lg transition-colors ${isOpen ? 'text-brand-pink' : 'text-gray-800 group-hover:text-brand-pink'}`}>
          {title}
        </span>
        <ChevronDown
          className={`text-gray-400 transition-transform duration-300 ${isOpen ? 'transform rotate-180 text-brand-pink' : ''}`}
          aria-hidden="true"
        />
      </button>
      <div
        id={contentId}
        role="region"
        aria-labelledby={buttonId}
        className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100 pb-4' : 'max-h-0 opacity-0'}`}
      >
        <div className="text-gray-600 leading-relaxed px-2">
          {children}
        </div>
      </div>
    </div>
  );
};

// --- Modal ---
export const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-scale-up">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="font-bold text-xl text-gray-800">{title}</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 focus:outline-none"><X size={20}/></button>
                </div>
                <div className="p-6">
                    {children}
                </div>
            </div>
        </div>
    );
};

// --- CSV Export Helper ---
export const downloadCSV = (data: any[], filename: string) => {
  if (!data || !data.length) {
    alert("No data to export");
    return;
  }
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => {
       const val = row[header];
       if (typeof val === 'object' && val !== null) return `"${JSON.stringify(val).replace(/"/g, '""')}"`;
       return `"${String(val).replace(/"/g, '""')}"`;
    }).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};