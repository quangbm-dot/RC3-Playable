'use strict';

function parseChapters(chapterX, chapterY) {
    const fullContent = `${chapterX || ''}\n${chapterY || ''}`;
    const trimmed = fullContent.replace(/^\s+|\s+$/g, '');
    if (!trimmed) return { headers: [], bodies: [] };

    const parts = trimmed.split(/^(Chapter \d+:[^\n]*)$/m);
    const headers = [];
    const bodies = [];
    for (let i = 1; i < parts.length; i += 2) {
        headers.push(parts[i].trim());
        bodies.push((parts[i + 1] || '').replace(/^\s+|\s+$/g, ''));
    }

    if (headers.length === 0) {
        headers.push('');
        bodies.push(trimmed);
    }

    return { headers, bodies };
}

function slugToVariableName(slug) {
    return slug
        .split('-')
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join('');
}

function slugToDisplayName(slug) {
    return slug
        .split('-')
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join(' ');
}

function escapeTemplateLiteral(str) {
    return String(str)
        .replace(/\\/g, '\\\\')
        .replace(/`/g, '\\`')
        .replace(/\$\{/g, '\\${');
}

module.exports = {
    parseChapters,
    slugToVariableName,
    slugToDisplayName,
    escapeTemplateLiteral,
};
