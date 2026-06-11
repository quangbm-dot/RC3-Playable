const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { readCsvRows } = require('../lib/read-csv.cjs');

const FIXTURE = path.join(__dirname, 'fixtures', 'sample.csv');

test('readCsvRows parses all rows with lowercased keys', async () => {
    const rows = await readCsvRows(FIXTURE);
    assert.equal(rows.length, 3);
    assert.equal(rows[0].slug, 'foo-bar');
    assert.equal(rows[0].type, 'A');
    assert.equal(rows[0].name, 'FOO_OUT');
    assert.equal(rows[1].type, 'B');
});

test('readCsvRows accepts a filter function', async () => {
    const rows = await readCsvRows(FIXTURE, (r) => r.type === 'A');
    assert.equal(rows.length, 2);
    assert.ok(rows.every((r) => r.type === 'A'));
});
