
import React, { useState, useCallback, useRef } from 'react';
import { FileUploader } from './components/FileUploader';
import { DataTable } from './components/DataTable';
import { SqlEditor } from './components/SqlEditor';
import { Spinner } from './components/Spinner';
import type { RowData, QueryResult } from './types';
import { initDb, createTableFromData, runQuery } from './services/dbService';

const App: React.FC = () => {
    const [consolidatedData, setConsolidatedData] = useState<RowData[] | null>(null);
    const [tableName, setTableName] = useState<string>('');
    const [isTableCreated, setIsTableCreated] = useState<boolean>(false);
    const [query, setQuery] = useState<string>('');
    const [queryResult, setQueryResult] = useState<QueryResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [statusMessage, setStatusMessage] = useState<string>('Upload Excel files to begin.');

    const dbRef = useRef<any>(null);

    const handleFilesProcessed = useCallback(async (data: RowData[], fileNames: string[]) => {
        setConsolidatedData(data);
        setStatusMessage(`${data.length} rows loaded from ${fileNames.length} file(s).`);
        const suggestedName = fileNames[0]?.replace(/\.xlsx?$/, '').replace(/[^a-zA-Z0-9]/g, '_') || 'sales_data';
        setTableName(suggestedName);
        setQuery(`SELECT * FROM ${suggestedName} LIMIT 10;`);
        // Reset subsequent steps
        setIsTableCreated(false);
        setQueryResult(null);
        setError(null);
        dbRef.current = null;
    }, []);

    const handleCreateTable = useCallback(async () => {
        if (!consolidatedData || !tableName) {
            setError("No data loaded or table name is empty.");
            return;
        }
        if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tableName)) {
            setError("Invalid table name. Use letters, numbers, and underscores, starting with a letter or underscore.");
            return;
        }

        setIsLoading(true);
        setStatusMessage('Initializing database and creating table...');
        setError(null);
        setQueryResult(null);

        try {
            const db = await initDb();
            dbRef.current = db;
            await createTableFromData(db, tableName, consolidatedData);
            setIsTableCreated(true);
            setStatusMessage(`Table '${tableName}' created successfully. You can now view the data and run queries.`);
        } catch (e) {
            const err = e as Error;
            console.error(err);
            setError(`Failed to create table: ${err.message}`);
            setStatusMessage('An error occurred.');
        } finally {
            setIsLoading(false);
        }
    }, [consolidatedData, tableName]);

    const handleRunQuery = useCallback(async () => {
        if (!dbRef.current || !query) {
            setError("Database not initialized or query is empty.");
            return;
        }
        
        setIsLoading(true);
        setError(null);
        setQueryResult(null);
        setStatusMessage('Executing SQL query...');

        try {
            const result = await runQuery(dbRef.current, query);
            setQueryResult(result);
            setStatusMessage(`Query executed successfully. Found ${result.rows.length} rows.`);
        } catch (e) {
            const err = e as Error;
            console.error(err);
            setError(`Query Error: ${err.message}`);
            setStatusMessage('An error occurred during query execution.');
        } finally {
            setIsLoading(false);
        }
    }, [query]);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-200 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600 mb-2">
                        Excel to SQL Query Tool 📊
                    </h1>
                    <p className="text-gray-400 text-lg">
                        Upload Excel files, load them into a temporary database, and run SQL queries instantly.
                    </p>
                </header>

                <main className="space-y-8">
                    {/* Step 1: File Upload */}
                    <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6">
                        <h2 className="text-2xl font-bold mb-4 text-cyan-400 border-b border-gray-600 pb-2">Step 1: Upload Data</h2>
                        <FileUploader onFilesProcessed={handleFilesProcessed} setIsLoading={setIsLoading} setStatusMessage={setStatusMessage} />
                    </div>

                    {/* Step 2: Create Table */}
                    {consolidatedData && (
                        <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6">
                            <h2 className="text-2xl font-bold mb-4 text-cyan-400 border-b border-gray-600 pb-2">Step 2: Name Your Table</h2>
                            <div className="flex flex-col sm:flex-row items-center gap-4">
                                <input
                                    type="text"
                                    value={tableName}
                                    onChange={(e) => setTableName(e.target.value)}
                                    placeholder="e.g., sales_data"
                                    className="w-full sm:w-1/2 bg-gray-700 border border-gray-600 rounded-md px-4 py-2 text-white focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                                />
                                <button
                                    onClick={handleCreateTable}
                                    disabled={isLoading || !tableName}
                                    className="w-full sm:w-auto px-6 py-2 bg-cyan-600 text-white font-semibold rounded-md hover:bg-cyan-700 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isLoading && !isTableCreated ? <Spinner /> : null}
                                    Create Table & Show View
                                </button>
                            </div>
                        </div>
                    )}
                    
                    {/* Status & Error Display */}
                    <div className="text-center my-4">
                        {isLoading && <div className="flex justify-center items-center gap-3 text-lg text-gray-300"><Spinner /><span>{statusMessage}...</span></div>}
                        {!isLoading && <p className="text-lg text-gray-400">{statusMessage}</p>}
                        {error && <div className="mt-4 p-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg text-left"><pre className="whitespace-pre-wrap font-mono"><code>{error}</code></pre></div>}
                    </div>

                    {/* Step 3: View Data and Query */}
                    {isTableCreated && consolidatedData && (
                         <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6 space-y-6">
                            <div>
                                <h2 className="text-2xl font-bold mb-4 text-cyan-400 border-b border-gray-600 pb-2">Data View: <span className="text-white font-mono">{tableName}</span></h2>
                                <DataTable data={consolidatedData} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold mb-4 text-cyan-400 border-b border-gray-600 pb-2">Step 3: Write SQL</h2>
                                <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start">
                                    <div className="lg:col-span-4">
                                        <SqlEditor value={query} onChange={setQuery} />
                                    </div>
                                    <button
                                        onClick={handleRunQuery}
                                        disabled={isLoading}
                                        className="w-full lg:w-auto h-12 px-6 py-2 bg-emerald-600 text-white font-semibold rounded-md hover:bg-emerald-700 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
                                    >
                                        Run Query
                                    </button>
                                </div>
                            </div>
                         </div>
                    )}
                    
                    {/* Query Results */}
                    {queryResult && (
                         <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6">
                            <h2 className="text-2xl font-bold mb-4 text-cyan-400 border-b border-gray-600 pb-2">Query Results</h2>
                            {queryResult.rows.length > 0 ? (
                                <DataTable data={queryResult.rows} headers={queryResult.columns} />
                            ) : (
                                <p className="text-gray-400">Query returned no results.</p>
                            )}
                         </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default App;
