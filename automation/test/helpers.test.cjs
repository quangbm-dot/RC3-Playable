const test = require('node:test');
const assert = require('node:assert/strict');
const {
    parseChapters,
    slugToVariableName,
    slugToDisplayName,
    escapeTemplateLiteral,
} = require('../lib/helpers.cjs');

test('parseChapters splits by "Chapter N:" headers', () => {
    const x = 'Chapter 1: Midwinter\nFirst body.\n\nChapter 2: The Severing\nSecond body.';
    const y = '\nChapter 3: The Weight\nThird body.';
    const { headers, bodies } = parseChapters(x, y);
    assert.deepEqual(headers, [
        'Chapter 1: Midwinter',
        'Chapter 2: The Severing',
        'Chapter 3: The Weight',
    ]);
    assert.equal(bodies.length, 3);
    assert.match(bodies[0], /First body\./);
    assert.match(bodies[2], /Third body\./);
});

test('parseChapters handles empty y column', () => {
    const { headers, bodies } = parseChapters('Chapter 1: Only\nbody', '');
    assert.deepEqual(headers, ['Chapter 1: Only']);
    assert.equal(bodies[0].trim(), 'body');
});

test('parseChapters returns empty arrays when both inputs empty', () => {
    const { headers, bodies } = parseChapters('', '');
    assert.deepEqual(headers, []);
    assert.deepEqual(bodies, []);
});

test('parseChapters falls back to single empty-header chapter when no marker present', () => {
    const { headers, bodies } = parseChapters('stray preamble without chapter marker', '');
    assert.deepEqual(headers, ['']);
    assert.equal(bodies.length, 1);
    assert.equal(bodies[0], 'stray preamble without chapter marker');
});

test('slugToVariableName converts kebab-case to PascalCase', () => {
    assert.equal(slugToVariableName('the-cursed-blood'), 'TheCursedBlood');
    assert.equal(slugToVariableName('made-to-match'), 'MadeToMatch');
    assert.equal(slugToVariableName('one'), 'One');
});

test('slugToDisplayName converts kebab-case to Title Case', () => {
    assert.equal(slugToDisplayName('the-cursed-blood'), 'The Cursed Blood');
    assert.equal(slugToDisplayName('made-to-match'), 'Made To Match');
});

test('escapeTemplateLiteral escapes backticks, ${, and backslashes', () => {
    assert.equal(escapeTemplateLiteral('a`b'), 'a\\`b');
    assert.equal(escapeTemplateLiteral('a${b}'), 'a\\${b}');
    assert.equal(escapeTemplateLiteral('a\\b'), 'a\\\\b');
    assert.equal(escapeTemplateLiteral('plain'), 'plain');
});
