import React from 'react';
import { Filter, MapPin, Globe, RefreshCcw } from 'lucide-react';
import { FilterState } from '../types';

interface SidebarProps {
  stations: string[];
  areas: string[];
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  onReset: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
    stations, 
    areas, 
    filters, 
    setFilters, 
    onReset 
}) => {
  return (
    <div className="w-full md:w-72 bg-white border-l border-gray-200 p-6 flex-shrink-0 flex flex-col h-full no-print overflow-y-auto">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <Filter className="text-primary" size={24} />
          لوحة التحكم
        </h2>
      </div>

      <div className="space-y-6 flex-1">
        
        {/* Area Filter */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
            <Globe size={16} />
            اختر المنطقة (Area)
          </label>
          <div className="relative">
            <select
              value={filters.area}
              onChange={(e) => setFilters(prev => ({ ...prev, area: e.target.value, station: '' }))} // Reset station when area changes
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition appearance-none"
            >
              <option value="">-- كل المناطق --</option>
              {areas.map(area => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center px-2 text-gray-700">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
        </div>

        {/* Station Filter */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
            <MapPin size={16} />
            اختر المحطة (Substation)
          </label>
          <div className="relative">
            <select
              value={filters.station}
              onChange={(e) => setFilters(prev => ({ ...prev, station: e.target.value }))}
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition appearance-none"
            >
              <option value="">-- كل المحطات --</option>
              {stations.map(station => (
                <option key={station} value={station}>{station}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center px-2 text-gray-700">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
        </div>

      </div>

      <div className="mt-auto pt-6 border-t border-gray-100">
        <button
          onClick={() => onReset()}
          className="w-full py-2 px-4 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition flex items-center justify-center gap-2"
        >
          <RefreshCcw size={16} />
          رفع ملف جديد
        </button>
      </div>
    </div>
  );
};

export default Sidebar;