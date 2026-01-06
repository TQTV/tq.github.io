import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, PlayCircle, AlertTriangle } from 'lucide-react';
import { processExcelData, generateMockData } from '../utils/excelHelpers';
import { DeviceData } from '../types';

interface FileUploaderProps {
  onDataLoaded: (sheets: Record<string, DeviceData[]>) => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onDataLoaded }) => {
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const arrayBuffer = evt.target?.result;
        const wb = XLSX.read(arrayBuffer, { type: 'array' });
        
        if (wb.SheetNames.length === 0) {
            setError("الملف فارغ لا يحتوي على أوراق عمل.");
            setIsProcessing(false);
            return;
        }

        const allSheetsData: Record<string, DeviceData[]> = {};
        let hasAnyData = false;

        // Loop through ALL sheets
        wb.SheetNames.forEach(sheetName => {
            const ws = wb.Sheets[sheetName];
            
            // STEP 1: Read as Array of Arrays first to find the Header Row
            const rawDataArray = XLSX.utils.sheet_to_json(ws, { header: 1 }) as any[][];
            
            if (rawDataArray.length === 0) {
                return; // Skip empty sheets
            }

            // STEP 2: Intelligent Header Detection using Scoring System AND Density Check
            let bestHeaderRowIndex = 0;
            let maxScore = 0;
            let maxFilledColumns = 0;

            // Scan the first 500 rows
            for (let i = 0; i < Math.min(rawDataArray.length, 500); i++) {
                const row = rawDataArray[i];
                if (!Array.isArray(row) || row.length === 0) continue;

                let score = 0;
                const rowString = JSON.stringify(row).toLowerCase();
                const filledColumnsCount = row.filter(cell => cell !== null && cell !== undefined && String(cell).trim() !== '').length;

                // Priority for Substation/Area as requested
                if (rowString.includes('substation')) score += 30;
                if (rowString.includes('area')) score += 30;
                if (rowString.includes('location')) score += 20;
                if (rowString.includes('division')) score += 20;
                
                if (rowString.includes('transformer')) score += 10;
                if (rowString.includes('serial')) score += 10;
                if (rowString.includes('manufacturer')) score += 10;
                if (rowString.includes('voltage')) score += 10;
                if (rowString.includes('المحطة')) score += 20;
                if (rowString.includes('المنطقة')) score += 20;

                // Logic: Prefer high semantic score. 
                // If scores are 0 (generic sheet), prefer row with most data (Density).
                if (score > maxScore) {
                    maxScore = score;
                    bestHeaderRowIndex = i;
                } else if (maxScore === 0 && filledColumnsCount > maxFilledColumns) {
                    maxFilledColumns = filledColumnsCount;
                    bestHeaderRowIndex = i;
                }
            }

            // STEP 3: Read data
            const data = XLSX.utils.sheet_to_json(ws, { range: bestHeaderRowIndex, defval: "" });
            const processed = processExcelData(data);
            
            if (processed.length > 0) {
                allSheetsData[sheetName] = processed;
                hasAnyData = true;
            }
        });

        if (!hasAnyData) {
            setError("لم يتم العثور على بيانات صالحة في أي ورقة عمل.");
            setIsProcessing(false);
            return;
        }
        
        onDataLoaded(allSheetsData);
        setIsProcessing(false);

      } catch (err) {
        console.error(err);
        setError("حدث خطأ أثناء قراءة الملف. تأكد من أن الملف صالح.");
        setIsProcessing(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleUseMock = () => {
    onDataLoaded({ "بيانات تجريبية": generateMockData() });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
      <div className="bg-white p-10 rounded-2xl shadow-xl border border-gray-100 max-w-lg w-full">
        <div className="mb-6 flex justify-center text-primary">
          <FileSpreadsheet size={64} />
        </div>
        
        <h1 className="text-2xl font-bold mb-2 text-gray-800">مرحباً بك في لوحة البيانات</h1>
        <p className="text-gray-500 mb-8">قم برفع ملف Excel الخاص بالمحطات والأجهزة (يتم دعم ملفات متعددة الأوراق)</p>

        {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-3 text-right">
                <AlertTriangle className="flex-shrink-0" size={24} />
                <p className="text-sm font-semibold">{error}</p>
            </div>
        )}

        <div className="space-y-4">
          <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-primary/30 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-primary/5 transition-colors group ${isProcessing ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
              {isProcessing ? (
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-3"></div>
              ) : (
                  <Upload className="w-8 h-8 mb-3 text-gray-400 group-hover:text-primary" />
              )}
              <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">{isProcessing ? 'جاري المعالجة...' : 'اضغط للرفع'}</span> أو اسحب الملف هنا</p>
              <p className="text-xs text-gray-400">ملفات .xlsx أو .xls</p>
            </div>
            <input type="file" className="hidden" accept=".xlsx, .xls" onChange={handleFileUpload} disabled={isProcessing} />
          </label>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-gray-200"></div>
            <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">أو للتجربة السريعة</span>
            <div className="flex-grow border-t border-gray-200"></div>
          </div>

          <button 
            onClick={handleUseMock}
            className="w-full py-3 px-4 bg-secondary text-white font-bold rounded-lg shadow hover:bg-amber-600 transition flex items-center justify-center gap-2"
          >
            <PlayCircle size={20} />
            استخدام بيانات تجريبية
          </button>
        </div>
      </div>
      
      <div className="mt-8 p-4 bg-blue-50 border border-blue-100 rounded-lg text-sm text-gray-600 max-w-md w-full text-right">
        <p className="font-bold mb-2 text-blue-800">مميزات جديدة:</p>
        <ul className="list-disc list-inside space-y-1">
            <li>دعم استيراد جميع أوراق العمل (Sheets) في الملف.</li>
            <li>التعرف التلقائي على الجداول حتى بدون عناوين صريحة.</li>
        </ul>
      </div>
    </div>
  );
};

export default FileUploader;