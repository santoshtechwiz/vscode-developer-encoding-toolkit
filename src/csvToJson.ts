import { parse } from 'csv-parse/sync';

export default function csvToJson(csv: string, withHeaders: boolean = true): any[] {
    return parse(csv, {
        columns: withHeaders,
        skip_empty_lines: true
    });
}
