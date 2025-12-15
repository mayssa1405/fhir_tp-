import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Filter, ChevronDown, Calendar, User, Hash } from 'lucide-react';

const SearchBar = ({
  placeholder = 'Rechercher...',
  onSearch,
  onClear,
  defaultValue = '',
  loading = false,
  disabled = false,
  className = '',
  filters = [],
  onFilterChange,
  instantSearch = false,
  debounceTime = 300
}) => {
  const [inputValue, setInputValue] = useState(defaultValue);
  const [selectedFilter, setSelectedFilter] = useState(filters[0]?.value || '');
  const [showFilters, setShowFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState({});
  const timeoutRef = useRef(null);
  const searchRef = useRef(null);

  // Effet pour le debouncing
  useEffect(() => {
    if (instantSearch && inputValue !== defaultValue) {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      
      timeoutRef.current = setTimeout(() => {
        handleSearch();
      }, debounceTime);
    }

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [inputValue, instantSearch]);

  // Focus sur le champ de recherche au montage
  useEffect(() => {
    if (searchRef.current && !defaultValue) {
      searchRef.current.focus();
    }
  }, []);

  const handleSearch = () => {
    const searchData = {
      query: inputValue,
      filter: selectedFilter,
      ...advancedFilters
    };
    
    if (onSearch) {
      onSearch(searchData);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    handleSearch();
  };

  const handleClear = () => {
    setInputValue('');
    if (onClear) {
      onClear();
    }
    if (searchRef.current) {
      searchRef.current.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      handleClear();
    }
  };

  const handleFilterChange = (filterValue) => {
    setSelectedFilter(filterValue);
    if (onFilterChange) {
      onFilterChange(filterValue);
    }
  };

  const handleAdvancedFilterChange = (key, value) => {
    const newFilters = { ...advancedFilters, [key]: value };
    setAdvancedFilters(newFilters);
  };

  const getFilterIcon = (filterValue) => {
    switch (filterValue) {
      case 'name':
      case 'patient':
        return <User size={16} />;
      case 'id':
      case 'identifier':
        return <Hash size={16} />;
      case 'date':
      case 'birthdate':
        return <Calendar size={16} />;
      default:
        return <Search size={16} />;
    }
  };

  return (
    <div className={`relative ${className}`}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="flex items-center bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm hover:shadow-md transition-shadow focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500">
          {/* Bouton filtre principal */}
          {filters.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center px-4 py-3 border-r border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-l-xl transition-colors"
              >
                {getFilterIcon(selectedFilter)}
                <ChevronDown size={16} className="ml-2" />
              </button>
              
              {/* Dropdown des filtres */}
              {showFilters && (
                <>
                  <div 
                    className="fixed inset-0 z-10"
                    onClick={() => setShowFilters(false)}
                  />
                  <div className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-20">
                    {filters.map((filter) => (
                      <button
                        key={filter.value}
                        type="button"
                        onClick={() => {
                          handleFilterChange(filter.value);
                          setShowFilters(false);
                        }}
                        className={`flex items-center w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 ${
                          selectedFilter === filter.value 
                            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' 
                            : 'text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {getFilterIcon(filter.value)}
                        <span className="ml-3">{filter.label}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Champ de recherche */}
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
              {loading ? (
                <div className="animate-spin rounded-full w-4 h-4 border-2 border-blue-200 border-t-blue-600"></div>
              ) : (
                <Search size={20} />
              )}
            </div>
            
            <input
              ref={searchRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled || loading}
              className="w-full pl-12 pr-12 py-3 bg-transparent border-0 focus:outline-none focus:ring-0 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50"
            />
            
            {/* Bouton effacer */}
            {inputValue && (
              <button
                type="button"
                onClick={handleClear}
                className="absolute inset-y-0 right-12 pr-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                disabled={disabled || loading}
              >
                <X size={20} />
              </button>
            )}
          </div>

          {/* Bouton recherche */}
          <button
            type="submit"
            disabled={disabled || loading || !inputValue.trim()}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-r-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? '...' : 'Rechercher'}
          </button>
        </div>
      </form>

      {/* Filtres avancés (optionnels) */}
      {(selectedFilter === 'date' || selectedFilter === 'birthdate') && (
        <div className="mt-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Filtres avancés
            </span>
            <Filter size={16} className="text-gray-400" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                Date de début
              </label>
              <input
                type="date"
                value={advancedFilters.startDate || ''}
                onChange={(e) => handleAdvancedFilterChange('startDate', e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-800 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 dark:text-gray-400 mb-2">
                Date de fin
              </label>
              <input
                type="date"
                value={advancedFilters.endDate || ''}
                onChange={(e) => handleAdvancedFilterChange('endDate', e.target.value)}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* Suggestions de recherche (optionnel) */}
      {inputValue && inputValue.length > 2 && !showFilters && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10 max-h-64 overflow-y-auto">
          <div className="p-2">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 px-3 py-2">
              Suggestions pour "{inputValue}"
            </p>
            <button
              type="button"
              onClick={() => {
                setInputValue(`${inputValue}*`);
                handleSearch();
              }}
              className="w-full text-left px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded text-gray-700 dark:text-gray-300"
            >
              Recherche partielle: "{inputValue}*"
            </button>
            <button
              type="button"
              onClick={() => {
                setInputValue(inputValue.toLowerCase());
                handleSearch();
              }}
              className="w-full text-left px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded text-gray-700 dark:text-gray-300"
            >
              Insensible à la casse
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Variante pour la recherche dans un tableau
export const TableSearch = ({ onSearch, placeholder = "Filtrer le tableau..." }) => (
  <div className="relative">
    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
      <Search size={18} className="text-gray-400" />
    </div>
    <input
      type="text"
      onChange={(e) => onSearch(e.target.value)}
      placeholder={placeholder}
      className="pl-10 pr-4 py-2 w-full border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
    />
  </div>
);

// Variante pour la recherche avec tags
export const TagSearch = ({ onSearch, tags = [], onTagClick }) => {
  const [searchValue, setSearchValue] = useState('');

  const handleSearch = () => {
    if (onSearch) {
      onSearch(searchValue);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <div className="flex-1 relative">
          <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Rechercher par tag..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
          />
        </div>
        <button
          onClick={handleSearch}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Rechercher
        </button>
      </div>
      
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((tag, index) => (
            <button
              key={index}
              onClick={() => onTagClick && onTagClick(tag)}
              className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;