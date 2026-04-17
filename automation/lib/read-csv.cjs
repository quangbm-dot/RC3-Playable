'use strict';

const fs = require('node:fs/promises');
const { parse } = require('csv-parse/sync');

async function readCsvRows(csvPath, filter = null) {
    const raw = await fs.readFile(csvPath, 'utf8');
    const rows = parse(raw, {
        columns: (header) => header.map((h) => h.toLowerCase().trim()),
        skip_empty_lines: true,
        relax_column_count: true,
        trim: false,
    });
    return typeof filter === 'function' ? rows.filter(filter) : rows;
}

module.exports = { readCsvRows };
