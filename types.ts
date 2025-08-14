
export type RowData = { [key: string]: any };

export interface QueryResult {
    columns: string[];
    rows: RowData[];
}
