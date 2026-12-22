'use client';

import { useState, useRef, useEffect, useId } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function CustomDropdown({
  label,
  options = [],
  value,
  onChange,
  className = '',
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const listboxId = useId();

  const selectedOption =
    options.find((opt) => String(opt.value) === String(value)) || options[0];

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      setIsOpen(false);
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        const currentIndex = options.findIndex((opt) => String(opt.value) === String(value));
        setHighlightedIndex(currentIndex >= 0 ? currentIndex : 0);
      } else if (highlightedIndex >= 0 && highlightedIndex < options.length) {
        onChange(options[highlightedIndex].value);
        setIsOpen(false);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(0);
      } else {
        setHighlightedIndex((prev) => (prev < options.length - 1 ? prev + 1 : 0));
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) {
        setIsOpen(true);
        setHighlightedIndex(options.length - 1);
      } else {
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : options.length - 1));
      }
    }
  }

  function handleSelect(optValue) {
    onChange(optValue);
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {label && (
        <label className="block text-[10.5px] uppercase tracking-[0.14em] font-semibold text-[#777078] mb-1.5">
          {label}
        </label>
      )}

      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`w-full min-h-[42px] px-3.5 py-2 rounded-[10px] border text-left flex items-center justify-between gap-2 text-xs sm:text-[13px] font-medium transition-all select-none ${
          isOpen
            ? 'bg-white border-[#871C45] ring-2 ring-[#871C45]/10 text-[#292329]'
            : 'bg-white hover:border-[#D5A64A] border-[#EDE7E8] text-[#292329]'
        }`}
      >
        <span className="truncate pr-1">
          {selectedOption?.label || selectedOption?.name || 'Select'}
        </span>
        <ChevronDown
          size={15}
          strokeWidth={1.75}
          className={`shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#871C45]' : 'text-[#871C45]'
          }`}
        />
      </button>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1.5 w-full max-h-60 overflow-y-auto rounded-[12px] bg-white border border-[#EDE7E8] shadow-[0_14px_34px_-10px_rgba(41,35,41,0.14)] z-50 py-1.5 text-xs sm:text-[13px] animate-fade-in focus:outline-none"
        >
          {options.map((opt, idx) => {
            const isSelected = String(opt.value) === String(value);
            const isHighlighted = idx === highlightedIndex;

            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(opt.value)}
                onMouseEnter={() => setHighlightedIndex(idx)}
                className={`min-h-[38px] px-3.5 py-2 cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                  isSelected
                    ? 'bg-[#F8EDF1] text-[#871C45] font-semibold'
                    : isHighlighted
                    ? 'bg-[#FAF8F9] text-[#292329]'
                    : 'text-[#292329] hover:bg-[#FAF8F9]'
                }`}
              >
                <span className="truncate">{opt.label || opt.name}</span>
                {isSelected && (
                  <Check size={14} strokeWidth={2.25} className="shrink-0 text-[#D5A64A]" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
