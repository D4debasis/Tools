
import React, { useCallback } from 'react';
import type { RowData } from '../types';

declare const XLSX: any;

interface FileUploaderProps {
  onFilesProcessed: (data: RowData[], fileNames: string[]) => void;
  setIsLoading: (isLoading: boolean) => void;
  setStatusMessage: (message: string) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFilesProcessed, setIsLoading, setStatusMessage }) => {

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsLoading(true);
    setStatusMessage(`Reading ${files.length} file(s)...`);

    try {
      const allData: RowData[] = [];
      const fileNames: string[] = [];
      
      for (const file of Array.from(files)) {
        fileNames.push(file.name);
        const data = await file.arrayBuffer();
        const workbook = XLSX.read(data);
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData: RowData[] = XLSX.utils.sheet_to_json(worksheet, { defval: "" });
        allData.push(...jsonData);
      }
      
      onFilesProcessed(allData, fileNames);
    } catch (error) {
      console.error("Error processing files:", error);
      setStatusMessage("Failed to read Excel files. Please ensure they are valid .xlsx or .xls files.");
    } finally {
      setIsLoading(false);
      // Reset file input value to allow re-uploading the same file
      event.target.value = ''; 
    }
  }, [onFilesProcessed, setIsLoading, setStatusMessage]);

  return (
    <div className="w-full">
      <label
        htmlFor="file-upload"
        className="relative cursor-pointer bg-gray-700 hover:bg-gray-600 border-2 border-dashed border-gray-500 rounded-lg p-8 flex flex-col justify-center items-center text-center transition-colors"
      >
        <svg className="w-12 h-12 mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
        <p className="text-lg font-semibold text-gray-300">
          <span className="text-cyan-400">Click to upload</span> or drag and drop
        </p>
        <p className="text-sm text-gray-500">Excel files (.xlsx, .xls)</p>
        <input
          id="file-upload"
          name="file-upload"
          type="file"
          className="sr-only"
          multiple
          accept=".xlsx, .xls"
          onChange={handleFileChange}
        />
      </label>
    </div>
  );
};
