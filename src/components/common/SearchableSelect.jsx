import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check, Plus } from 'lucide-react';

/**
 * A compact, searchable dropdown with a search bar at the top,
 * a scrollable list, and support for custom typed entries.
 */
export default function SearchableSelect({
  label,
  value,
  onChange,
  options = [],
  placeholder = "Select or type...",
  allowCustom = true,
  onAddCustom,
  compact = false,
  icon: Icon,
  className = ""
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredOptions = options.filter(opt =>
    opt.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  const isExactMatch = options.some(
    opt => opt.toLowerCase() === searchTerm.toLowerCase().trim()
  );

  const isAllOrEmpty = !value || 
    value === 'All' || 
    value === 'All Countries' || 
    value === 'All States' || 
    value === 'All States / Regions' || 
    value === 'All Categories';
  const isActive = !isAllOrEmpty;

  const handleSelect = (selectedValue) => {
    onChange(selectedValue);
    setSearchTerm('');
    setIsOpen(false);
  };

  const handleCustomUse = () => {
    if (searchTerm.trim()) {
      const customVal = searchTerm.trim();
      if (onAddCustom) {
        onAddCustom(customVal);
      }
      onChange(customVal);
      setSearchTerm('');
      setIsOpen(false);
    }
  };

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-xs font-black uppercase text-neutral-800 mb-1">
          {label}
        </label>
      )}

      {/* Trigger Button - Always Crisp & High Contrast */}
      <div
        onClick={() => {
          setIsOpen(!isOpen);
          setSearchTerm('');
        }}
        className={
          compact
            ? `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 text-xs font-bold cursor-pointer transition-all shadow-2xs ${
                isActive
                  ? 'bg-[#0B3B2C] text-white border-[#0B3B2C]'
                  : 'bg-white text-neutral-950 border-neutral-300 hover:border-neutral-900'
              }`
            : "w-full px-3.5 py-2.5 rounded-xl border-2 border-neutral-300 text-xs font-bold text-neutral-950 bg-white flex items-center justify-between cursor-pointer hover:border-neutral-900 transition-colors shadow-2xs"
        }
      >
        <div className="flex items-center gap-1.5 truncate">
          {Icon && (
            <Icon 
              className={`w-3.5 h-3.5 flex-shrink-0 stroke-[2.5] ${
                isActive && compact ? 'text-emerald-300' : 'text-[#0B3B2C]'
              }`} 
            />
          )}
          <span 
            className={
              compact 
                ? `truncate font-extrabold text-xs ${isActive ? 'text-white' : 'text-neutral-950'}`
                : `font-bold text-xs ${value ? 'text-neutral-950' : 'text-neutral-600'}`
            }
          >
            {value || placeholder}
          </span>
        </div>
        <ChevronDown 
          className={`w-3.5 h-3.5 ml-1 transition-transform flex-shrink-0 stroke-[2.5] ${
            isActive && compact ? 'text-white' : 'text-neutral-900'
          } ${isOpen ? 'rotate-180' : ''}`} 
        />
      </div>

      {/* Dropdown Popup - Guaranteed Visible On Top */}
      {isOpen && (
        <div className="absolute z-[100] left-0 min-w-[260px] max-w-xs sm:max-w-sm mt-1.5 bg-white rounded-2xl border-2 border-neutral-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          {/* Search Input */}
          <div className="p-2 border-b border-neutral-100 bg-neutral-50/90">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    if (filteredOptions.length > 0) {
                      handleSelect(filteredOptions[0]);
                    } else if (allowCustom && searchTerm.trim()) {
                      handleCustomUse();
                    }
                  }
                }}
                placeholder="Search or add new..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border-2 border-neutral-200 text-xs font-semibold text-neutral-900 bg-white focus:outline-none focus:border-[#0B3B2C]"
              />
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-64 overflow-y-auto p-1.5 text-xs">
            {/* Custom value option if searched text isn't in list */}
            {allowCustom && searchTerm.trim() && !isExactMatch && (
              <div
                onClick={handleCustomUse}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 cursor-pointer font-bold border border-emerald-200 mb-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span className="truncate">
                  + Add &amp; save <span className="underline">"{searchTerm.trim()}"</span> for future
                </span>
              </div>
            )}

            {filteredOptions.length === 0 && (!allowCustom || !searchTerm.trim()) && (
              <div className="px-3 py-4 text-center text-[11px] text-neutral-400">
                No matching options found.
              </div>
            )}

            {filteredOptions.map((opt) => {
              const isSelected = value === opt;
              return (
                <div
                  key={opt}
                  onClick={() => handleSelect(opt)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                    isSelected ? 'bg-neutral-100 font-bold text-neutral-950' : 'hover:bg-neutral-50 text-neutral-700'
                  }`}
                >
                  <span className="truncate">{opt}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
