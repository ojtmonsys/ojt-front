import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    icon,
    className = '',
    id,
    ...props
}) => {
    const inputId = id || props.name;

    return (
        <div className="space-y-1.5">
            {label && (
                <label htmlFor={inputId} className="block text-sm font-semibold text-gray-700 dark:text-slate-300 ml-1">
                    {label}
                </label>
            )}
            <div className="relative group">
                {icon && (
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400 group-focus-within:text-green-600 dark:group-focus-within:text-green-400 transition-colors">
                        {icon}
                    </div>
                )}
                <input
                    id={inputId}
                    className={`
            block w-full rounded-xl border-gray-200 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800 shadow-sm 
            focus:bg-white dark:focus:bg-slate-900 focus:ring-4 focus:ring-green-500/10 focus:border-green-500 dark:focus:border-green-400
            transition-all duration-200 ease-in-out
            disabled:bg-gray-100 dark:disabled:bg-slate-900/50 disabled:text-gray-500 dark:disabled:text-slate-500 disabled:cursor-not-allowed
            placeholder:text-gray-400 dark:placeholder:text-slate-500 text-sm text-slate-900 dark:text-white
            ${icon ? 'pl-9' : 'px-3'} py-2
            ${error ? 'border-red-300 focus:border-red-500 focus:ring-red-500/10 bg-red-50/50 dark:bg-red-900/10' : 'hover:border-gray-300 dark:hover:border-slate-600'}
            ${className}
          `}
                    {...props}
                />
            </div>
            {error && <p className="text-sm text-red-500 font-medium ml-1 animate-slide-up">{error}</p>}
        </div>
    );
};
