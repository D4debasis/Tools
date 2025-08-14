
import type { RowData, QueryResult } from '../types';

declare const initSqlJs: (config: { locateFile: (file: string) => string }) => Promise<any>;

// Initializes the sql.js database
export const initDb = async () => {
    try {
        const SQL = await initSqlJs({
            locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/${file}`
        });
        return new SQL.Database();
    } catch (e) {
        console.error("Failed to initialize sql.js:", e);
        throw new Error("Could not load the database engine. Please check your internet connection and try again.");
    }
};

// Creates a table and populates it with data from a JSON array
export const createTableFromData = async (db: any, tableName: string, data: RowData[]): Promise<void> => {
    if (data.length === 0) {
        throw new Error("Cannot create table from empty data.");
    }

    const columns = Object.keys(data[0]);
    const columnDefs = columns.map(col => `\`${col}\` TEXT`).join(', ');
    
    db.run(`DROP TABLE IF EXISTS \`${tableName}\`;`);
    db.run(`CREATE TABLE \`${tableName}\` (${columnDefs});`);

    const stmt = db.prepare(`INSERT INTO \`${tableName}\` VALUES (${columns.map(() => '?').join(',')});`);
    
    data.forEach(row => {
        const values = columns.map(col => {
            const val = row[col];
            // stringify objects/arrays, handle null/undefined, and convert others to string
            if (val === null || typeof val === 'undefined') return null;
            if (typeof val === 'object') return JSON.stringify(val);
            return String(val);
        });
        stmt.bind(values);
        stmt.step();
        stmt.reset();
    });

    stmt.free();
};

// Executes a SQL query and returns formatted results
export const runQuery = async (db: any, query: string): Promise<QueryResult> => {
    try {
        const results = db.exec(query);
        if (results.length === 0) {
            return { columns: [], rows: [] };
        }
        
        const { columns, values } = results[0];
        const rows: RowData[] = values.map((row: any[]) => {
            const rowObject: RowData = {};
            columns.forEach((col: string, index: number) => {
                rowObject[col] = row[index];
            });
            return rowObject;
        });

        return { columns, rows };
    } catch (e) {
        // sql.js throws errors with useful messages
        throw e;
    }
};
