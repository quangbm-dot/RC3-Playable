'use strict';

const fs = require('node:fs/promises');
const { parse } = require('csv-parse/sync');

const STRUCTURAL_FIELDS = new Set(['slug', 'type', 'name']);

async function readCsvRows(csvPath, filter = null) {
    const raw = await fs.readFile(csvPath, 'utf8');
    const rows = parse(raw, {
        columns: (header) => header.map((h) => h.toLowerCase().trim()),
        skip_empty_lines: true,
        relax_column_count: true,
        trim: false,
    });
    for (const row of rows) {
        for (const key of Object.keys(row)) {
            if (typeof row[key] !== 'string') continue;
            if (STRUCTURAL_FIELDS.has(key)) {
                row[key] = row[key].replace(/^\uFEFF/, '').trim();
            } else {
                row[key] = row[key].replace(/\r\n/g, '\n').replace(/\r/g, '');
            }
        }
    }
    return typeof filter === 'function' ? rows.filter(filter) : rows;
}

module.exports = { readCsvRows };
