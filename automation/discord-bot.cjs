'use strict';

const path = require('node:path');
const fs = require('node:fs/promises');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const { Client, Events, GatewayIntentBits, AttachmentBuilder } = require('discord.js');
const { runAutomation } = require('./automate.cjs');

const { DISCORD_TOKEN, CSV_PATH } = process.env;
if (!DISCORD_TOKEN) {
    console.error('Missing DISCORD_TOKEN in automation/.env');
    process.exit(1);
}
if (!CSV_PATH) {
    console.error('Missing CSV_PATH in automation/.env');
    process.exit(1);
}

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
let running = false;

function fmtEvent(evt) {
    if (evt.type === 'start') return `⏳ Starting — ${evt.total} rows matched.`;
    if (evt.type === 'row-start') return `[${evt.index + 1}/${evt.total}] ${evt.row.slug} — building...`;
    if (evt.type === 'row-success') return `[${evt.index + 1}/${evt.total}] ${evt.row.slug} ✅`;
    if (evt.type === 'row-error') return `[${evt.index + 1}/${evt.total}] ${evt.row.slug} ❌ ${evt.error}`;
    if (evt.type === 'done') return `Done. built=${evt.built.length} skipped=${evt.skipped.length}`;
    return '';
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, (c) => {
    console.log(`Bot online as ${c.user.tag}`);
});

const COMMAND_TO_TYPE = {
    'rc2-automate-playable-a': 'A',
    'rc2-automate-playable-b': 'B',
    'rc2-automate-playable-c': 'C',
    'rc2-automate-playable-d': 'D',
};

client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    const type = COMMAND_TO_TYPE[interaction.commandName];
    if (!type) return;

    if (running) {
        await interaction.reply({ content: '⛔ Another automation run is in progress. Try again later.', ephemeral: true });
        return;
    }

    const slug = interaction.options.getString('slug') || null;

    running = true;
    await interaction.deferReply();

    const lines = [`Running \`${interaction.commandName}\`${slug ? ` slug=${slug}` : ''}`];
    const pushLine = async (line) => {
        if (!line) return;
        lines.push(line);
        const body = lines.slice(-25).join('\n');
        await interaction.editReply({ content: body.slice(-1900) }).catch(() => {});
    };

    try {
        const result = await runAutomation({
            type,
            slug,
            csvPath: CSV_PATH,
            onProgress: (evt) => {
                if (evt.type === 'log') return;
                pushLine(fmtEvent(evt));
            },
        });

        const attachments = [];
        const oversized = [];
        for (const { outputPath } of result.built) {
            const stat = await fs.stat(outputPath);
            if (stat.size > MAX_UPLOAD_BYTES) {
                oversized.push(`${path.basename(outputPath)} (${(stat.size / 1024 / 1024).toFixed(1)} MB)`);
                continue;
            }
            attachments.push(new AttachmentBuilder(outputPath));
        }
        if (oversized.length) {
            await pushLine(`⚠️ Skipping upload (>25MB): ${oversized.join(', ')}`);
        }
        if (attachments.length) {
            await interaction.followUp({ content: `📦 Built files (${attachments.length})`, files: attachments });
        } else {
            await pushLine('No files to upload.');
        }
    } catch (err) {
        await pushLine(`💥 Fatal: ${err.message}`);
    } finally {
        running = false;
    }
});

client.login(DISCORD_TOKEN);
