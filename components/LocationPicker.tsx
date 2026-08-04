"use client";

import { useEffect, useState, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSearch, 
  faMapMarkerAlt, 
  faSpinner, 
  faTimes, 
  faLocationDot,
  faClock,
  faBuilding,
  faCity,
  faRoad,
  faHome,
  faStore
} from '@fortawesome/free-solid-svg-icons';

type LocationPickerProps = {
  onLocationSelect: (location: string, coordinates: { lat: number; lng: number }) => void;
  initialValue?: string;
  placeholder?: string;
};

export default function LocationPicker({ 
  onLocationSelect, 
  initialValue = '',
  placeholder = 'Search for a location in Lahore...' 
}: LocationPickerProps) {
  const [searchQuery, setSearchQuery] = useState(initialValue);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(initialValue);
  const [isOpen, setIsOpen] = useState(false);
  const [recentLocations, setRecentLocations] = useState<string[]>([]);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Load recent locations from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentLocations');
    if (saved) {
      try {
        setRecentLocations(JSON.parse(saved));
      } catch {
        setRecentLocations([]);
      }
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchLocation = async (query: string) => {
    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    setLoading(true);
    setIsOpen(true);
    
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=8&countrycodes=pk&addressdetails=1`,
        {
          headers: {
            'Accept-Language': 'en',
          },
        }
      );
      const data = await response.json();
      setSuggestions(data);
    } catch (error) {
      console.error('Search error:', error);
      setSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  const selectLocation = (place: any) => {
    const lat = parseFloat(place.lat);
    const lng = parseFloat(place.lon);
    const displayName = place.display_name;
    
    setSearchQuery(displayName);
    setSelectedLocation(displayName);
    setSuggestions([]);
    setIsOpen(false);
    
    // Save to recent locations
    const updated = [displayName, ...recentLocations.filter(l => l !== displayName)].slice(0, 5);
    setRecentLocations(updated);
    localStorage.setItem('recentLocations', JSON.stringify(updated));
    
    onLocationSelect(displayName, { lat, lng });
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSuggestions([]);
    setIsOpen(false);
  };

  const getPlaceType = (place: any) => {
    if (place.type === 'city') return '🏙️ City';
    if (place.type === 'town') return '🏘️ Town';
    if (place.type === 'village') return '🏡 Village';
    if (place.type === 'suburb') return '🏘️ Suburb';
    if (place.type === 'neighbourhood') return '🏠 Neighborhood';
    if (place.type === 'road') return '🛣️ Road';
    if (place.type === 'street') return '🛣️ Street';
    if (place.type === 'building') return '🏢 Building';
    if (place.type === 'amenity') return '📍 Landmark';
    if (place.class === 'highway') return '🛣️ Road';
    if (place.class === 'waterway') return '💧 Waterway';
    if (place.class === 'landuse') return '🏞️ Area';
    return '📍';
  };

  return (
    <div ref={wrapperRef} className="relative">
      {/* Search Input */}
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2">
          <FontAwesomeIcon 
            icon={faSearch} 
            className={`w-4 h-4 transition ${loading ? 'text-blue-400' : 'text-gray-500'}`}
          />
        </div>
        
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
            const value = e.target.value;
            setSearchQuery(value);
            if (value.length >= 2) {
              searchLocation(value);
            } else {
              setSuggestions([]);
              setIsOpen(false);
            }
          }}
          onFocus={() => {
            if (searchQuery.length >= 2 && suggestions.length > 0) {
              setIsOpen(true);
            }
          }}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-3 rounded-lg bg-white/10 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
        />
        
        {/* Clear button */}
        {searchQuery && (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition"
          >
            <FontAwesomeIcon icon={faTimes} className="w-4 h-4" />
          </button>
        )}
        
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 text-blue-400 animate-spin" />
          </div>
        )}
      </div>

      {/* Suggestions Dropdown */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-slate-800 border border-gray-700 rounded-xl shadow-2xl max-h-72 overflow-y-auto">
          {/* Loading state */}
          {loading && (
            <div className="px-4 py-4 text-center text-gray-400 text-sm">
              <FontAwesomeIcon icon={faSpinner} className="w-4 h-4 animate-spin mr-2" />
              Searching...
            </div>
          )}

          {/* Results */}
          {!loading && suggestions.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs text-gray-500 border-b border-gray-700">
                <FontAwesomeIcon icon={faLocationDot} className="w-3 h-3 mr-2" />
                {suggestions.length} locations found
              </div>
              {suggestions.map((place, index) => (
                <button
                  key={index}
                  onClick={() => selectLocation(place)}
                  className="w-full text-left px-4 py-3 hover:bg-slate-700 transition border-b border-gray-700/50 last:border-0 flex items-start gap-3 group"
                >
                  <div className="w-8 h-8 rounded-full bg-blue-600/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <FontAwesomeIcon icon={faMapMarkerAlt} className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">
                      {place.display_name.split(',').slice(0, 3).join(',')}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-400">
                        {getPlaceType(place)}
                      </span>
                      <span className="text-xs text-gray-500">
                        📍 {parseFloat(place.lat).toFixed(4)}, {parseFloat(place.lon).toFixed(4)}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* No results */}
          {!loading && suggestions.length === 0 && searchQuery.length >= 2 && (
            <div className="px-4 py-6 text-center text-gray-400 text-sm">
              <FontAwesomeIcon icon={faMapMarkerAlt} className="w-6 h-6 text-gray-600 mb-2" />
              <p>No locations found</p>
              <p className="text-xs text-gray-500 mt-1">Try typing a different area or landmark</p>
            </div>
          )}

          {/* Recent Locations */}
          {!loading && searchQuery.length < 2 && recentLocations.length > 0 && (
            <div>
              <div className="px-4 py-2 text-xs text-gray-500 border-b border-gray-700">
                <FontAwesomeIcon icon={faClock} className="w-3 h-3 mr-2" />
                Recent Locations
              </div>
              {recentLocations.map((loc, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSearchQuery(loc);
                    setSelectedLocation(loc);
                    setIsOpen(false);
                    searchLocation(loc);
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-slate-700 transition flex items-center gap-3"
                >
                  <FontAwesomeIcon icon={faLocationDot} className="w-4 h-4 text-gray-500" />
                  <span className="text-white text-sm truncate">{loc}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Selected location indicator */}
      {selectedLocation && !isOpen && (
        <div className="mt-2 text-sm text-gray-400 flex items-center gap-2">
          <FontAwesomeIcon icon={faMapMarkerAlt} className="w-3 h-3 text-green-400" />
          <span>📍 {selectedLocation}</span>
        </div>
      )}
    </div>
  );
}