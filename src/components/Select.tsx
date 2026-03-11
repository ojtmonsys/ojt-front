import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export interface SelectOption {
    value: string;
    label: string;
}

interface SelectProps {
    label?: string;
    value: string;
    onChange: (value: string) => void;
    options: SelectOption[];
    error?: string;
    placeholder?: string;
    className?: string; // Container class
    buttonClassName?: string; // Button/Trigger class
    required?: boolean;
    disabled?: boolean;
    id?: string;
}

export const Select: React.FC<SelectProps> = ({
    label,
    value,
    onChange,
    options,
    error,
    placeholder = 'Select an option',
    className = '',
    buttonClassName = '',
    required = false,
    disabled = false,
    id,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);

    const selectedOption = options.find(opt => opt.value === value);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node) &&
                !(event.target as Element).closest('.select-dropdown-portal')
            ) {
                setIsOpen(false);
            }
        };

        const handleScroll = () => {
            if (isOpen && buttonRef.current) {
                updatePosition();
            }
        };

        const handleResize = () => {
            if (isOpen) setIsOpen(false);
        };

        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('scroll', handleScroll, true);
        window.addEventListener('resize', handleResize);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('scroll', handleScroll, true);
            window.removeEventListener('resize', handleResize);
        };
    }, [isOpen]);

    const updatePosition = () => {
        if (buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + window.scrollY,
                left: rect.left + window.scrollX,
                width: rect.width
            });
        }
    };

    useLayoutEffect(() => {
        if (isOpen) {
            updatePosition();
        }
    }, [isOpen]);

    const handleSelect = (optionValue: string) => {
        onChange(optionValue);
        setIsOpen(false);
    };

    return (
        <div className={`space-y-1.5 ${className}`} ref={containerRef}>
            {label && (
                <label
                    htmlFor={id}
                    className={`block text-sm font-semibold ml-1 ${error ? 'text-red-500 dark:text-red-400' : 'text-gray-700 dark:text-slate-300'
                        }`}
                >
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}

            <div className="relative">
                <button
                    ref={buttonRef}
                    type="button"
                    onClick={() => !disabled && setIsOpen(!isOpen)}
                    disabled={disabled}
                    className={`
                        w-full flex items-center justify-between
                        rounded-xl border bg-white dark:bg-slate-800 shadow-sm
                        pl-3 pr-2 py-2 text-left text-sm
                        transition-all duration-200 ease-in-out
                        ${error
                            ? 'border-red-300 dark:border-red-800 focus:ring-4 focus:ring-red-500/10 focus:border-red-500'
                            : 'border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600 focus:ring-4 focus:ring-green-500/10 focus:border-green-500'
                        }
                        ${disabled ? 'bg-gray-50 dark:bg-slate-900 text-gray-500 dark:text-slate-500 cursor-not-allowed' : 'cursor-pointer'}
                        ${buttonClassName}
                    `}
                >
                    <span className={`block truncate ${!selectedOption ? 'text-gray-400 dark:text-slate-400' : 'text-gray-900 dark:text-slate-200'}`}>
                        {selectedOption ? selectedOption.label : placeholder}
                    </span>
                    <span className="pointer-events-none flex items-center justify-center text-gray-400 dark:text-slate-500">
                        <ChevronDown
                            size={18}
                            className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                        />
                    </span>
                </button>

                {createPortal(
                    <AnimatePresence>
                        {isOpen && !disabled && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2 }}
                                className="select-dropdown-portal fixed z-[9999] overflow-hidden rounded-xl bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm"
                                style={{
                                    top: `${dropdownPosition.top + 4}px`,
                                    left: `${dropdownPosition.left}px`,
                                    width: `${dropdownPosition.width}px`,
                                    position: 'absolute'
                                }}
                            >
                                <div className="max-h-60 overflow-y-auto py-1 custom-scrollbar">
                                    {options.length === 0 ? (
                                        <div className="relative cursor-default select-none py-2 pl-3 pr-9 text-gray-400 dark:text-slate-500 italic text-center">
                                            No options available
                                        </div>
                                    ) : (
                                        options.map((option) => (
                                            <div
                                                key={option.value}
                                                className={`
                                            relative cursor-pointer select-none py-2.5 pl-4 pr-9 
                                            transition-colors duration-150
                                            ${option.value === value
                                                        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 font-medium'
                                                        : 'text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-700/50'
                                                    }
                                        `}
                                                onClick={() => handleSelect(option.value)}
                                            >
                                                <span className="block truncate">
                                                    {option.label}
                                                </span>
                                                {option.value === value && (
                                                    <span className="absolute inset-y-0 right-0 flex items-center pr-3 text-green-600 dark:text-green-500">
                                                        <Check size={16} />
                                                    </span>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>,
                    document.body
                )}
            </div>

            {error && (
                <p className="text-sm text-red-500 font-medium ml-1 animate-slide-up">
                    {error}
                </p>
            )}
        </div>
    );
};
