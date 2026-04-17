'use strict';

const {
    slugToDisplayName,
    escapeTemplateLiteral,
} = require('./helpers.cjs');

const VARIABLE_NAME = 'CurrentStory';

function generateDataTs({ slug, blurb, headers, bodies }) {
    if (headers.length !== bodies.length) {
        throw new Error(`Header/body count mismatch: ${headers.length} vs ${bodies.length}`);
    }
    const displayName = slugToDisplayName(slug);
    const headerLiteral = headers.map((h) => JSON.stringify(h)).join(', ');
    const storyDataInAppLiteral = headers
        .map((_, i) => JSON.stringify(`${slug}:${i + 1}`))
        .join(', ');
    const chaptersLiteral = bodies
        .map((body) => '        `' + escapeTemplateLiteral(body) + '`')
        .join(',\n');
    const escapedBlurb = escapeTemplateLiteral(blurb || '');

    return `import Cover from "../assets/cover/${slug}-cover.png";
import Banner from "../assets/cover/${slug}-baner.png";
import Text from "../assets/cover/${slug}-text.png";

import ribbonImg from "../assets/assest_v11/ribbon_1.png";
import type { StoryPath } from "./types";

export const ${VARIABLE_NAME}: StoryPath = {
    name: "${displayName}",
    image: Cover,
    titleImage: Banner,
    chapterText: \`\`,
    blurb: \`${escapedBlurb}\`,
    ribbonImg: ribbonImg,
    storyTitleImg: Text,
    ChapterHeader: [${headerLiteral}],
    storyDataInApp: [${storyDataInAppLiteral}],
    ContentEachChapter: [
${chaptersLiteral}
    ]
}
`;
}

module.exports = { generateDataTs };
