const test = require('node:test');
const assert = require('node:assert/strict');
const { generateDataTs } = require('../lib/generate-data-ts.cjs');

test('generateDataTs renders imports from src/assets/cover/', () => {
    const output = generateDataTs({
        slug: 'the-cursed-blood',
        blurb: 'Short blurb.',
        headers: ['Chapter 1: Hello'],
        bodies: ['Body text.'],
    });
    assert.match(output, /from "\.\.\/assets\/cover\/the-cursed-blood-cover\.png"/);
    assert.match(output, /from "\.\.\/assets\/cover\/the-cursed-blood-baner\.png"/);
    assert.match(output, /from "\.\.\/assets\/cover\/the-cursed-blood-text\.png"/);
});

test('generateDataTs exports fixed CurrentStory variable with Title Case name', () => {
    const output = generateDataTs({
        slug: 'the-cursed-blood',
        blurb: '',
        headers: ['Chapter 1: X'],
        bodies: ['b'],
    });
    assert.match(output, /export const CurrentStory: StoryPath/);
    assert.match(output, /name: "The Cursed Blood"/);
});

test('generateDataTs fills storyDataInApp based on chapter count', () => {
    const output = generateDataTs({
        slug: 'foo-bar',
        blurb: '',
        headers: ['Chapter 1: A', 'Chapter 2: B', 'Chapter 3: C'],
        bodies: ['a', 'b', 'c'],
    });
    assert.match(output, /storyDataInApp: \["foo-bar:1", "foo-bar:2", "foo-bar:3"\]/);
});

test('generateDataTs escapes backticks in content', () => {
    const output = generateDataTs({
        slug: 'x',
        blurb: 'has `tick`',
        headers: ['Chapter 1: X'],
        bodies: ['dollar ${sign}'],
    });
    assert.match(output, /has \\`tick\\`/);
    assert.match(output, /dollar \\\$\{sign\}/);
});

test('generateDataTs renders ChapterHeader array with exact strings', () => {
    const output = generateDataTs({
        slug: 'x',
        blurb: '',
        headers: ['Chapter 1: Alpha', 'Chapter 2: Beta'],
        bodies: ['a', 'b'],
    });
    assert.match(output, /ChapterHeader: \["Chapter 1: Alpha", "Chapter 2: Beta"\]/);
});
