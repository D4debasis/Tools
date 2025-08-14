
import React, { useState, useMemo } from 'react';
import type { RowData } from '../types';
import { ArrowLeftIcon, ArrowRightIcon } from './icons';

interface DataTableProps {
  data: RowData[];
  headers?: string[]; // Optional: if not provided, derived from data
}

const ROWS_PER_PAGE = 15;

export const DataTable: React.FC<DataTableProps> = ({ data, headers: initialHeaders }) => {
  const [currentPage, setCurrentPage] = useState(1);

  const { headers, totalPages, paginatedData } = useMemo(() => {
    const headers = initialHeaders || (data.length > 0 ? Object.keys(data[0]) : []);
    const totalPages = Math.ceil(data.length / ROWS_PER_PAGE);
    const startIndex = (currentPage - 1) * ROWS_PER_PAGE;
    const paginatedData = data.slice(startIndex, startIndex + ROWS_PER_PAGE);
    return { headers, totalPages, paginatedData };
  }, [data, currentPage, initialHeaders]);

  const goToNextPage = () => setCurrentPage((page) => Math.min(page + 1, totalPages));
  const goToPreviousPage = () => setCurrentPage((page) => Math.max(page - 1, 1));

  if (!data || data.length === 0) {
    return <p className="text-gray-400 p-4 text-center">No data to display.</p>;
  }

  return (
    <div className="w-full">
      <div className="overflow-x-auto rounded-lg border border-gray-700 bg-gray-800/50">
        <table className="min-w-full divide-y divide-gray-700">
          <thead className="bg-gray-700/50">
            <tr>
              {headers.map((header) => (
                <th key={header} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-700">
            {paginatedData.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-gray-700/60 transition-colors">
                {headers.map((header, colIndex) => (
                  <td key={`${rowIndex}-${colIndex}`} className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono">
                    {String(row[header])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-gray-400">
          <div>
            Page <span className="font-semibold text-gray-200">{currentPage}</span> of <span className="font-semibold text-gray-200">{totalPages}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={goToPreviousPage}
              disabled={currentPage === 1}
              className="p-2 rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5" />
            </button>
            <button
              onClick={goToNextPage}
              disabled={currentPage === totalPages}
              className="p-2 rounded-md hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ArrowRightIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
