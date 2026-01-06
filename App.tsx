import React, { useState, useMemo } from 'react';
import { DeviceData, FilterState } from './types';
import Sidebar from './components/Sidebar';
import DataView from './components/DataView';
import FileUploader from './components/FileUploader';

const App: React.FC = () => {
  // Store all sheets: Key = SheetName, Value = Data
  const [sheetsData, setSheetsData] = useState<Record<string, DeviceData[]> | null>(null);
  const [activeSheet, setActiveSheet] = useState<string>('');
  
  const [filters, setFilters] = useState<FilterState>({
    station: '',
    area: ''
  });

  // Handle data loaded from file uploader (multiple sheets)
  const handleDataLoaded = (data: Record<string, DeviceData[]>) => {
      setSheetsData(data);
      const sheetNames = Object.keys(data);
      if (sheetNames.length > 0) {
          setActiveSheet(sheetNames[0]);
      }
  };

  // Get current active sheet data
  const currentData = useMemo(() => {
      if (!sheetsData || !activeSheet) return [];
      return sheetsData[activeSheet] || [];
  }, [sheetsData, activeSheet]);

  // Extract unique Areas for CURRENT sheet
  const uniqueAreas = useMemo(() => {
    if (!currentData) return [];
    const areas = new Set<string>();
    currentData.forEach(item => {
        const a = item.areaName;
        if (typeof a === 'string' && a.trim() !== '' && a.toLowerCase() !== 'null') {
            areas.add(a.trim());
        }
    });
    return Array.from(areas).sort((a, b) => a.localeCompare(b, 'ar'));
  }, [currentData]);

  // Extract unique stations for CURRENT sheet, optionally filtered by Area
  const uniqueStations = useMemo(() => {
    if (!currentData) return [];
    
    const stations = new Set<string>();
    
    currentData.forEach(item => {
        // If an area is selected, only show stations in that area
        if (filters.area && item.areaName !== filters.area) {
            return;
        }

        const s = item.stationName;
        if (typeof s === 'string' && 
            s.trim() !== '' && 
            s !== 'غير محدد' &&
            s.toLowerCase() !== 'substation' &&
            s.toLowerCase() !== 'null') {
            stations.add(s.trim());
        }
    });
    
    const list = Array.from(stations).sort((a, b) => a.localeCompare(b, 'ar'));
    
    // Add 'غير محدد' if needed (e.g. for generic sheets)
    const hasUndefined = currentData.some(d => d.stationName === 'غير محدد' && (!filters.area || d.areaName === filters.area));
    if (hasUndefined) {
        list.push('غير محدد');
    }

    return list;
  }, [currentData, filters.area]);

  // Filter logic for CURRENT sheet
  const filteredData = useMemo(() => {
    if (!currentData) return [];
    return currentData.filter(item => {
      let match = true;
      // Filter by Area
      if (filters.area && item.areaName !== filters.area) {
          match = false;
      }
      // Filter by Station
      if (match && filters.station && item.stationName !== filters.station) {
          match = false;
      }
      return match;
    });
  }, [currentData, filters]);

  const handleReset = () => {
    setSheetsData(null);
    setActiveSheet('');
    setFilters({ station: '', area: '' });
  };

  const handleSheetChange = (sheetName: string) => {
      setActiveSheet(sheetName);
      setFilters({ station: '', area: '' }); // Reset filters when switching sheets
  };

  if (!sheetsData) {
    return <FileUploader onDataLoaded={handleDataLoaded} />;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      {/* Sidebar for navigation/filtering */}
      <Sidebar 
        stations={uniqueStations}
        areas={uniqueAreas}
        filters={filters}
        setFilters={setFilters}
        onReset={handleReset}
      />

      {/* Main Content Area */}
      <main className="flex-1 h-full overflow-y-auto overflow-x-hidden">
        <DataView 
          data={filteredData} 
          filters={filters}
          sheetNames={Object.keys(sheetsData)}
          activeSheet={activeSheet}
          onSheetChange={handleSheetChange}
        />
      </main>
    </div>
  );
};

export default App;