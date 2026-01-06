import React, { useMemo, useState } from 'react';
import { DeviceData, FilterState, INTERNAL_KEYS } from '../types';
import { Printer, AlertCircle, ChevronDown, FileText, Calendar, Droplet, ArrowRight, X, Check, Square, CheckSquare, Minus, Download, Layers } from 'lucide-react';

interface DataViewProps {
  data: DeviceData[];
  filters: FilterState;
  sheetNames: string[];
  activeSheet: string;
  onSheetChange: (sheetName: string) => void;
}

const DataView: React.FC<DataViewProps> = ({ data, filters, sheetNames, activeSheet, onSheetChange }) => {
  const [showPrintMenu, setShowPrintMenu] = useState(false);
  const [previewReport, setPreviewReport] = useState<string | null>(null);
  
  // State to manage interactive checkboxes in reports
  const [reportCheckboxes, setReportCheckboxes] = useState<Record<string, Record<string, boolean>>>({});

  // State to manage dates per report item
  const [reportDates, setReportDates] = useState<Record<string, string>>({});

  // State for Table Row Selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Get dynamic headers from the first row of data
  const columns = useMemo(() => {
    if (data.length === 0) return [];
    // We filter out internal keys to show only Excel columns
    const allKeys = Object.keys(data[0]);
    return allKeys.filter(key => !INTERNAL_KEYS.includes(key));
  }, [data]);

  // Handle selecting a report template -> Opens Preview Mode
  const handleSelectReport = (reportName: string) => {
    setPreviewReport(reportName);
    setShowPrintMenu(false);
  };

  // Close Preview
  const closePreview = () => {
    setPreviewReport(null);
  };

  // Trigger actual Browser Print directly
  const executePrint = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    // Add a small delay to ensure the event loop is clear before triggering print.
    // This fixes issues where window.print() is ignored if called immediately during an event handler.
    setTimeout(() => {
      window.print();
    }, 100);
  };

  // Trigger Save PDF
  const executeSavePDF = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    
    // Same fix for PDF save (which uses print dialog)
    setTimeout(() => {
      window.print();
    }, 100);
  };

  // --- SELECTION LOGIC ---
  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
        const newSet = new Set(prev);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        return newSet;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === data.length && data.length > 0) {
        setSelectedIds(new Set()); // Deselect all
    } else {
        const allIds = data.map(d => d.id);
        setSelectedIds(new Set(allIds)); // Select all
    }
  };

  // Toggle checkbox state for a specific item and label (Report Specific)
  const toggleReportCheckbox = (itemId: string, label: string) => {
    setReportCheckboxes(prev => {
        const itemState = prev[itemId] || {};
        return {
            ...prev,
            [itemId]: {
                ...itemState,
                [label]: !itemState[label]
            }
        };
    });
  };

  // Update date for a specific item
  const updateReportDate = (itemId: string, newDate: string) => {
    setReportDates(prev => ({
        ...prev,
        [itemId]: newDate
    }));
  };

  // Determine the default context title
  const contextTitle = filters.station ? filters.station : (filters.area ? `منطقة: ${filters.area}` : 'شامل');

  // Determine which data to show in reports
  const reportData = useMemo(() => {
      if (selectedIds.size > 0) {
          return data.filter(item => selectedIds.has(item.id));
      }
      return data;
  }, [data, selectedIds]);

  // Helper Component for the "Underlined Field" in the form
  const FormField = ({ label, value, className = "", labelClass = "" }: { label: string, value?: string | number, className?: string, labelClass?: string }) => (
    <div className={`flex items-end gap-1 mb-1 ${className}`}>
        <span className={`font-bold text-black whitespace-nowrap text-[11px] ${labelClass}`}>{label}</span>
        <div className="border-b border-black flex-grow px-1 font-mono text-blue-900 text-[11px] font-bold min-h-[18px]">
            {value}
        </div>
    </div>
  );

  // --- REPORT RENDERER: OIL SAMPLE FORM ---
  const renderOilSampleReport = () => {
    
    // Helper Component for Interactive Checkboxes inside this specific report
    const InteractiveCheckBox: React.FC<{ itemId: string, label: string, className?: string }> = ({ itemId, label, className = "" }) => {
        const isChecked = reportCheckboxes[itemId]?.[label] || false;
        
        return (
            <div 
                className={`flex items-center gap-1 mb-0.5 cursor-pointer group ${className}`}
                onClick={() => toggleReportCheckbox(itemId, label)}
            >
                <div className={`w-3.5 h-3.5 border border-black flex-shrink-0 bg-white flex items-center justify-center transition-colors ${isChecked ? 'bg-black' : ''}`}>
                    {isChecked && <Check size={12} className="text-white font-bold" strokeWidth={4} />}
                </div>
                <span className="text-black font-semibold text-[10px] leading-tight group-hover:text-primary transition-colors">{label}</span>
            </div>
        );
    };

    // Helper to render a SINGLE form instance (to be used twice per page)
    const SingleForm = ({ item }: { item: DeviceData }) => {
        const isOtherSelected = reportCheckboxes[item.id]?.["Other"];
        const currentDate = reportDates[item.id] || new Date().toISOString().split('T')[0];

        // MAPPING LOGIC
        const valSerial = item['Serial Number'] || item['Serial number'] || '';
        const valYear = item['Manufacture Year'] || item['Year of Manufacture'] || '';
        const valMVA = item['MVA'] || item['Rating (MVA)'] || '';
        const valKV = item['KV Levels'] || item['Voltage level'] || '';
        const valSubstation = item['Substation'] || item.stationName;
        const valArea = item['Area'] || item.areaName;
        const valDispatch = item['Transformer number'] || '';
        const valManufacturer = item['Manufacturer'] || '';

        return (
            <div className="border-2 border-black p-3 h-[45%] relative flex flex-col bg-white box-border">
                 {/* Header Logos */}
                 <div className="flex justify-between items-end mb-2 border-b-2 border-black pb-2 shrink-0">
                    <div>
                        <h3 className="text-gray-600 font-serif text-xs font-bold">Central Labs - Dammam</h3>
                    </div>
                    <div className="text-right">
                        <h3 className="font-bold text-base font-serif text-black">National Grid sa</h3>
                        <h4 className="text-right text-sm font-arabic font-bold text-black">نقل الكهرباء</h4>
                    </div>
                </div>

                {/* Main Content Grid: 2 Columns */}
                <div className="grid grid-cols-2 gap-6 h-full flex-grow">
                    
                    {/* LEFT COLUMN: EQUIPMENT DATA */}
                    <div className="border-r border-gray-300 pr-3 flex flex-col justify-between">
                        <div>
                            <h1 className="text-center text-sm font-bold uppercase underline mb-3 tracking-wide font-serif text-black">EQUIPMENT DATA</h1>
                            
                            <FormField label="SUBSTATION NAME :" value={valSubstation} />
                            <FormField label="AREA :" value={valArea} />

                            <div className="mt-2 mb-2">
                                <span className="font-bold text-[11px] block mb-1">EQUIPMENT TYPE :</span>
                                <div className="grid grid-cols-2 gap-y-1 gap-x-2 ml-2">
                                    <InteractiveCheckBox itemId={item.id} label="Transformer" />
                                    <InteractiveCheckBox itemId={item.id} label="Shunt Reactor" />
                                    <InteractiveCheckBox itemId={item.id} label="New Oil" />
                                    <InteractiveCheckBox itemId={item.id} label="Load Tapchanger" />
                                    <InteractiveCheckBox itemId={item.id} label="Circuit Breaker" />
                                    <InteractiveCheckBox itemId={item.id} label="Others" />
                                </div>
                            </div>

                            <FormField label="Dispatch No:" value={valDispatch} className="mt-2" />
                            <FormField label="Serial Number" value={valSerial} />
                            <FormField label="Manufacturer :" value={valManufacturer} />
                            <FormField label="Year Manufacture :" value={valYear} />
                            <FormField label="Sample Temp :" value="" />
                            
                            <div className="flex gap-2 items-end mb-1 mt-1">
                                <div className="flex items-end gap-1 flex-1">
                                    <span className="font-bold text-[11px] whitespace-nowrap">Rating :</span>
                                    <div className="border-b border-black px-1 flex-grow min-w-[30px] text-center font-mono text-blue-900 text-[11px] font-bold">
                                        {valMVA}
                                    </div>
                                    <span className="font-bold text-[11px]">MVA</span>
                                </div>
                                <div className="flex items-end gap-1 flex-1">
                                    <div className="border-b border-black px-1 flex-grow min-w-[30px] text-center font-mono text-blue-900 text-[11px] font-bold">
                                        {valKV}
                                    </div>
                                    <span className="font-bold text-[11px]">KV</span>
                                </div>
                            </div>

                            <FormField label="COMMENTS :" value="" />
                        </div>
                        
                        <div className="mt-2 pt-1 border-t border-gray-200">
                            <h3 className="font-bold text-[11px] mb-1">RESULTS SEND TO :</h3>
                            <div className="grid grid-cols-1 gap-0">
                                <FormField label="Name:" value="Mohammed Shaban" />
                                <FormField label="E-mail :" value="2551578004" />
                                <FormField label="Phone/Mobile :" value="" />
                            </div>
                        </div>
                    </div>

                    {/* RIGHT COLUMN: INSULATING OIL SAMPLE */}
                    <div className="pl-1 flex flex-col justify-between">
                        <div>
                            <h1 className="text-center text-sm font-bold uppercase underline mb-3 tracking-wide font-serif text-black">INSULATING OIL SAMPLE</h1>
                            
                            <div className="flex gap-2">
                                <div className="flex items-end gap-1 mb-1 flex-1">
                                    <span className="font-bold text-black whitespace-nowrap text-[11px]">DATE :</span>
                                    <div className="border-b border-black flex-grow min-h-[18px]">
                                        <input 
                                            type="date" 
                                            value={currentDate}
                                            onChange={(e) => updateReportDate(item.id, e.target.value)}
                                            className="w-full bg-transparent font-mono text-blue-900 text-[11px] font-bold outline-none h-full cursor-pointer p-0"
                                        />
                                    </div>
                                </div>
                                <FormField label="TIME :" value="" className="flex-1" />
                            </div>

                            <FormField label="SAMPLE DRAWN BY :" value="" />
                            <div className="flex gap-2">
                            <FormField label="ID :" value="" className="flex-1" />
                            <FormField label="TEL/MOB :" value="" className="flex-1" />
                            </div>

                            <div className="mt-3 mb-3">
                                <span className="font-bold text-[11px] mb-1 block">SAMPLE TAKEN FROM:</span>
                                <div className="flex justify-between gap-2 flex-wrap">
                                    <InteractiveCheckBox itemId={item.id} label="Main Tank Bottom" />
                                    <InteractiveCheckBox itemId={item.id} label="Main Tank Top" />
                                    <InteractiveCheckBox itemId={item.id} label="Other" />
                                </div>
                            </div>

                            <div className="flex gap-2 mt-3 items-start">
                                <div className="flex-1">
                                    <span className="font-bold text-[11px] mb-1 block">TEST REQUIRED :</span>
                                    <div className="ml-1 space-y-1.5">
                                        <InteractiveCheckBox itemId={item.id} label="Oil Quality Test (OQ)" />
                                        <InteractiveCheckBox itemId={item.id} label="Dissolved Gas-in-Oil Analysis (DGA)" />
                                        <InteractiveCheckBox itemId={item.id} label="Furanic Compounds" />
                                        <InteractiveCheckBox itemId={item.id} label="Corrosive Sulfur" />
                                        <InteractiveCheckBox itemId={item.id} label="Passivators" />
                                    </div>
                                </div>

                                <div className="flex-1 pt-1">
                                    {isOtherSelected && (
                                        <div className="grid grid-cols-2 gap-x-1 gap-y-1">
                                            {['CBL R', 'CBL Y', 'CBL B', 'CBL N', 'OLTC 1', 'OLTC 2', 'OLTC 3'].map((opt) => (
                                                <InteractiveCheckBox 
                                                    key={opt} 
                                                    itemId={item.id} 
                                                    label={opt} 
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <FormField label="OTHERS :" value="" className="mt-3" />
                        </div>

                        <div className="mt-2">
                            <span className="font-bold text-[11px] mb-1 block">REASON FOR TEST:</span>
                            <div className="ml-1 grid grid-cols-2 gap-y-1.5">
                                <InteractiveCheckBox itemId={item.id} label="Commissioning" />
                                <InteractiveCheckBox itemId={item.id} label="Investigate" />
                                <InteractiveCheckBox itemId={item.id} label="Warranty" />
                                <InteractiveCheckBox itemId={item.id} label="Failure" />
                                <InteractiveCheckBox itemId={item.id} label="Annual" />
                                <div className="flex items-center gap-1 col-span-2">
                                    <div className="w-3.5 h-3.5 border border-black bg-white flex-shrink-0"></div>
                                    <span className="text-black font-semibold text-[10px] whitespace-nowrap">Processing Sample #</span>
                                    <div className="border-b border-black flex-grow min-w-[30px]"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Prepare Pages Logic: Group items by 2
    const pages = [];
    for (let i = 0; i < reportData.length; i += 2) {
        pages.push(reportData.slice(i, i + 2));
    }

    return (
        <div className="w-full bg-gray-100 min-h-screen pb-20">
             {/* Print Specific Styles - FORCE A4 AND REMOVE BROWSER MARGINS */}
             <style>{`
                @media print {
                    @page { margin: 0; size: A4 portrait; }
                    body, html, #root {
                        width: 100%;
                        height: 100%;
                        margin: 0;
                        padding: 0;
                    }
                    /* Ensure headers/footers of browser are hidden if possible (user setting dependent) */
                    /* Force background graphics */
                    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                }
             `}</style>

             {/* Print Actions Header */}
             <div className="w-full bg-white/10 backdrop-blur-md border-b border-white/10 p-4 sticky top-0 z-50 flex justify-between items-center text-white no-print shadow-lg bg-gray-900">
                <h2 className="text-lg font-bold flex items-center gap-2">
                    <Droplet size={20} className="text-amber-500"/>
                    <span>معاينة: نموذج عينات الزيت</span>
                    <span className="bg-amber-600 text-white text-xs px-2 py-0.5 rounded-full ml-2">
                        الصفحات: {pages.length} (إجمالي: {reportData.length})
                    </span>
                </h2>
                <div className="flex gap-3">
                     <button type="button" onClick={closePreview} className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition text-sm">إغلاق</button>
                     <button type="button" onClick={executeSavePDF} className="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded-lg transition text-sm font-bold flex items-center gap-2">
                        <Download size={16} /> حفظ PDF
                     </button>
                     <button type="button" onClick={executePrint} className="bg-primary hover:bg-teal-600 px-4 py-2 rounded-lg transition text-sm font-bold flex items-center gap-2">
                        <Printer size={16} /> طباعة
                     </button>
                </div>
            </div>

            {/* Loop through PAGES (Chunks of 2) */}
            <div className="flex flex-col items-center p-4 md:p-8 gap-8">
                {pages.map((pageItems, pageIndex) => (
                    <div 
                        key={pageIndex} 
                        className="bg-white w-[210mm] min-h-[297mm] shadow-xl 
                                   print:shadow-none print:w-full print:h-[100vh] print:m-0 
                                   p-[10mm] print:py-[8mm] print:px-[5mm] 
                                   mx-auto text-left break-after-page 
                                   flex flex-col justify-between box-border overflow-hidden" 
                        dir="ltr"
                    >
                        
                        {/* FIRST ITEM */}
                        <SingleForm item={pageItems[0]} />

                        {/* SEPARATOR / CUT LINE IF TWO ITEMS EXIST */}
                        {pageItems.length > 1 && (
                            <div className="flex items-center justify-center z-10 relative h-0">
                                <span className="bg-white px-2 text-gray-400 text-[10px] flex items-center gap-2 border border-gray-200 rounded-full shadow-sm print:hidden">
                                    <span className="border-t border-dashed border-gray-400 w-4"></span>
                                    Cut Here
                                    <span className="border-t border-dashed border-gray-400 w-4"></span>
                                </span>
                                {/* Print only dashed line */}
                                <div className="hidden print:block absolute w-full border-b border-dashed border-gray-300 top-0"></div>
                            </div>
                        )}

                        {/* SECOND ITEM (IF EXISTS) OR PLACEHOLDER */}
                        {pageItems.length > 1 ? (
                             <SingleForm item={pageItems[1]} />
                        ) : (
                            <div className="h-[45%] flex items-center justify-center border-2 border-dashed border-gray-300 text-gray-300 text-sm rounded-lg bg-gray-50">
                                -- Empty Slot --
                            </div>
                        )}
                        
                    </div>
                ))}
            </div>
        </div>
    );
  };

  // If selection made but no data found
  if (data.length === 0 && sheetNames.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500 bg-white rounded-2xl border border-gray-200 m-4 p-10">
        <div className="bg-red-50 p-4 rounded-full mb-4">
            <AlertCircle size={32} className="text-red-500" />
        </div>
        <h3 className="text-lg font-bold text-gray-800">لا توجد بيانات</h3>
        <p>الورقة المختارة فارغة أو لا توجد نتائج تطابق الفلاتر.</p>
      </div>
    );
  }

  // --- PREVIEW MODE RENDER ---
  if (previewReport) {
      if (previewReport === 'نموذج عينات الزيت') {
          return renderOilSampleReport();
      }

    // DEFAULT TABLE REPORT PREVIEW
    const finalTitle = previewReport ? `${previewReport} - ${contextTitle}` : `تقرير: ${contextTitle}`;
    
    return (
      <div className="fixed inset-0 z-50 bg-gray-800/95 overflow-y-auto flex flex-col items-center animate-fade-in">
        <style>{`
          @media print {
              @page { size: landscape; margin: 10mm; }
              body, html, #root, #root > div, main {
                  height: auto !important;
                  min-height: 100% !important;
                  overflow: visible !important;
                  background: white !important;
                  display: block !important;
                  width: auto !important;
              }
              nav, aside, .no-print { display: none !important; }
          }
        `}</style>

        {/* Top Action Bar (No Print) */}
        <div className="w-full bg-white/10 backdrop-blur-md border-b border-white/10 p-4 sticky top-0 z-50 flex justify-between items-center text-white no-print shadow-lg">
           <h2 className="text-lg font-bold flex items-center gap-2">
             <FileText size={20} />
             <span>معاينة: {previewReport}</span>
             <span className="bg-blue-600 ml-2 text-xs px-2 py-0.5 rounded-full">{reportData.length} عنصر</span>
           </h2>
           <button 
             type="button"
             onClick={closePreview}
             className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition"
             title="إغلاق المعاينة"
           >
             <X size={24} />
           </button>
        </div>

        {/* Paper Container */}
        <div className="my-8 w-full max-w-[297mm] bg-white shadow-2xl min-h-[210mm] p-[10mm] md:p-[15mm] text-black print:m-0 print:w-full print:shadow-none print:p-0">
            
            {/* Report Header */}
            <div className="border-b-4 border-double border-gray-800 pb-6 mb-8 text-center relative">
                <div className="absolute right-0 top-0 text-xs text-gray-500 text-right print:block hidden">
                   رقم الوثيقة: {Math.floor(Math.random() * 10000)}<br/>
                   التاريخ: {new Date().toLocaleDateString('ar-SA')}
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{previewReport}</h1>
                <h2 className="text-xl text-gray-600">{contextTitle}</h2>
            </div>

            {/* The Data Table */}
            <div className="overflow-x-visible">
              <table className="w-full text-right border-collapse border border-gray-300 text-sm">
                <thead className="bg-gray-100 text-gray-800 font-bold border-b-2 border-gray-800 print:bg-gray-200">
                  <tr>
                    <th className="p-3 border border-gray-300 w-12 text-center">#</th>
                    {columns.map((col) => (
                      <th key={col} className="p-3 border border-gray-300 whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {reportData.map((row, index) => (
                    <tr key={row.id} className="break-inside-avoid">
                      <td className="p-2 border border-gray-300 text-center font-bold bg-gray-50 print:bg-transparent">
                        {index + 1}
                      </td>
                      {columns.map((col) => (
                        <td key={`${row.id}-${col}`} className="p-2 border border-gray-300">
                          {row[col] !== undefined && row[col] !== null ? String(row[col]) : '-'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Report Footer */}
            <div className="mt-12 pt-8 border-t border-gray-300 break-inside-avoid">
                <div className="flex justify-between items-end px-8 text-center font-semibold">
                    <div>
                        <p className="mb-4 text-gray-500 text-sm">إعداد المهندس/الفني</p>
                        <p>.......................................</p>
                    </div>
                    <div>
                        <p className="mb-4 text-gray-500 text-sm">اعتماد مدير القسم</p>
                        <p>.......................................</p>
                    </div>
                </div>
                <div className="mt-8 text-center text-xs text-gray-400 print:text-gray-600">
                    تم استخراج هذا التقرير آلياً من نظام لوحة بيانات المحطات
                </div>
            </div>
        </div>

        {/* Bottom Floating Action Bar for Print */}
        <div className="sticky bottom-6 z-50 flex gap-4 no-print animate-bounce-in">
             <button
                type="button"
                onClick={closePreview}
                className="bg-gray-600 text-white px-6 py-3 rounded-full shadow-lg hover:bg-gray-700 transition flex items-center gap-2 font-bold"
             >
                <X size={20} />
                إلغاء
             </button>

             <button
                type="button"
                onClick={executeSavePDF}
                className="bg-blue-600 text-white px-8 py-3 rounded-full shadow-xl hover:bg-blue-700 transition flex items-center gap-2 font-bold ring-2 ring-white/20"
             >
                <Download size={20} />
                حفظ PDF
             </button>

             <button
                type="button"
                onClick={executePrint}
                className="bg-primary text-white px-8 py-3 rounded-full shadow-xl hover:bg-teal-800 transition flex items-center gap-2 font-bold ring-2 ring-white/20"
             >
                <Printer size={20} />
                طباعة
             </button>
        </div>
      </div>
    );
  }

  // --- STANDARD VIEW RENDER ---
  return (
    <div className="flex flex-col h-full bg-gray-50/50 p-6 md:p-8">
      {/* Header with Print Dropdown */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">تفاصيل البيانات</h1>
          <p className="text-gray-500 text-sm mt-1">
             عرض {data.length} سجل - {contextTitle}
          </p>
          {selectedIds.size > 0 && (
             <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-bold border border-amber-200">
                <CheckSquare size={14} />
                تم تحديد {selectedIds.size} عنصر
             </div>
          )}
        </div>
        
        {/* Print Menu Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowPrintMenu(!showPrintMenu)}
            className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-lg hover:bg-teal-800 transition shadow-lg shadow-primary/20"
          >
            <Printer size={18} />
            طباعة نماذج
            <ChevronDown size={16} className={`transition-transform duration-200 ${showPrintMenu ? 'rotate-180' : ''}`} />
          </button>

          {showPrintMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowPrintMenu(false)}></div>
              
              <div className="absolute left-0 mt-2 w-56 bg-white rounded-lg shadow-xl border border-gray-100 z-20 overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                <div className="p-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">اختر النموذج</div>
                
                <button 
                  type="button"
                  onClick={() => handleSelectReport('نموذج عينات الزيت')}
                  className="w-full text-right px-4 py-3 hover:bg-gray-50 flex items-center gap-3 text-sm text-gray-700 transition border-b border-gray-50"
                >
                  <Droplet size={16} className="text-amber-500" />
                  نموذج عينات الزيت
                  {selectedIds.size > 0 && <span className="mr-auto text-xs bg-gray-200 px-2 rounded-full text-gray-600">{selectedIds.size}</span>}
                </button>
                
                <button 
                  type="button"
                  onClick={() => handleSelectReport('نموذج التقرير الشهري')}
                  className="w-full text-right px-4 py-3 hover:bg-gray-50 flex items-center gap-3 text-sm text-gray-700 transition border-b border-gray-50"
                >
                  <Calendar size={16} className="text-blue-500" />
                  نموذج التقرير الشهري
                </button>
                
                <button 
                  type="button"
                  onClick={() => handleSelectReport('نموذج التقرير السنوي')}
                  className="w-full text-right px-4 py-3 hover:bg-gray-50 flex items-center gap-3 text-sm text-gray-700 transition"
                >
                  <FileText size={16} className="text-green-500" />
                  نموذج التقرير السنوي
                </button>

                <div className="border-t border-gray-100 mt-1 pt-1">
                   <button 
                    type="button"
                    onClick={() => handleSelectReport('')} // Empty string = Default Generic Report
                    className="w-full text-right px-4 py-3 hover:bg-gray-50 flex items-center gap-3 text-sm text-gray-500 transition"
                  >
                    <ArrowRight size={16} />
                    طباعة الجدول الحالي
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* NEW: Sheets Selection Tabs */}
      {sheetNames.length > 0 && (
        <div className="mb-6 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300">
            <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 text-gray-500 ml-4 font-bold text-sm shrink-0">
                    <Layers size={18} />
                    أوراق العمل:
                </div>
                {sheetNames.map(sheet => (
                    <button
                        key={sheet}
                        onClick={() => onSheetChange(sheet)}
                        className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border flex items-center gap-2 ${
                            activeSheet === sheet
                            ? 'bg-primary text-white border-primary shadow-md'
                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:text-primary'
                        }`}
                    >
                        {sheet}
                        {activeSheet === sheet && <div className="w-1.5 h-1.5 rounded-full bg-white/50" />}
                    </button>
                ))}
            </div>
        </div>
      )}

      {/* Dynamic Data Table (Screen View) */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1 flex flex-col min-h-0">
        <div className="overflow-x-auto overflow-y-auto h-full">
          {data.length > 0 ? (
          <table className="w-full text-right border-collapse relative">
            <thead className="bg-gray-50 text-gray-700 font-bold border-b border-gray-200 sticky top-0 z-10 shadow-sm">
              <tr>
                {/* SELECT ALL CHECKBOX */}
                <th className="p-4 w-12 text-center bg-gray-100/90 backdrop-blur sticky right-0 z-20 border-l border-gray-200">
                    <button type="button" onClick={toggleSelectAll} className="flex items-center justify-center text-gray-500 hover:text-primary transition">
                         {selectedIds.size === 0 ? <Square size={20} /> : 
                          selectedIds.size === data.length ? <CheckSquare size={20} className="text-primary" /> : <Minus size={20} className="text-primary" />}
                    </button>
                </th>

                <th className="p-4 w-12 text-center bg-gray-100/90 backdrop-blur border-l border-gray-100">#</th>
                
                {columns.map((col) => (
                  <th key={col} className="p-4 whitespace-nowrap min-w-[150px] border-l border-gray-100 last:border-l-0">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.map((row, index) => {
                const isSelected = selectedIds.has(row.id);
                return (
                <tr 
                    key={row.id} 
                    className={`transition group ${isSelected ? 'bg-blue-50/60 hover:bg-blue-50' : 'hover:bg-gray-50'}`}
                >
                  {/* ROW CHECKBOX */}
                  <td className="p-4 text-center sticky right-0 z-10 border-l border-gray-100 bg-inherit">
                     <button type="button" onClick={() => toggleSelection(row.id)} className="flex items-center justify-center text-gray-400 hover:text-primary transition">
                         {isSelected ? <CheckSquare size={20} className="text-primary" /> : <Square size={20} />}
                     </button>
                  </td>

                  <td className="p-4 text-center text-gray-400 font-mono border-l border-gray-100">
                    {index + 1}
                  </td>
                  {columns.map((col) => (
                    <td key={`${row.id}-${col}`} className="p-4 whitespace-nowrap text-sm text-gray-700 border-l border-gray-100 last:border-l-0">
                      {row[col] !== undefined && row[col] !== null ? String(row[col]) : '-'}
                    </td>
                  ))}
                </tr>
              )})}
            </tbody>
          </table>
          ) : (
             <div className="flex flex-col items-center justify-center h-full text-gray-500 p-10">
                <AlertCircle size={32} className="text-gray-300 mb-2" />
                <p>الورقة المختارة فارغة</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataView;