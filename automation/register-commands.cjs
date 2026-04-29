'use strict';

const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
    console.error('Missing DISCORD_TOKEN / CLIENT_ID / GUILD_ID in automation/.env');
    process.exit(1);
}

function buildCommand(suffix, typeLabel) {
    return new SlashCommandBuilder()
        .setName(`rc2-automate-playable-${suffix}`)
        .setDescription(`Run the Playable-${typeLabel} automation for every type=${typeLabel} row in the CSV.`)
        .addStringOption((opt) =>
            opt
                .setName('slug')
                .setDescription('Optional: process only this slug')
                .setRequired(false),
        )
        .toJSON();
}

(async () => {
    const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
    await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), {
        body: [
            buildCommand('a', 'A'),
            buildCommand('b', 'B'),
            buildCommand('c', 'C'),
            buildCommand('d', 'D'),
        ],
    });
    console.log('Slash commands registered on guild', GUILD_ID);
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
