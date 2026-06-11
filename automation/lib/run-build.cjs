'use strict';

const { spawn } = require('node:child_process');

function runCommand({ cmd, args, cwd, timeoutMs, onLog }) {
    return new Promise((resolve, reject) => {
        const child = spawn(cmd, args, { cwd, shell: true });
        let stdout = '';
        let stderr = '';
        const timer = setTimeout(() => {
            child.kill('SIGKILL');
            reject(new Error(`Timeout after ${timeoutMs}ms: ${cmd} ${args.join(' ')}`));
        }, timeoutMs);

        child.stdout.on('data', (chunk) => {
            const s = chunk.toString();
            stdout += s;
            if (onLog) onLog(s);
        });
        child.stderr.on('data', (chunk) => {
            const s = chunk.toString();
            stderr += s;
            if (onLog) onLog(s);
        });
        child.on('error', (err) => {
            clearTimeout(timer);
            reject(err);
        });
        child.on('close', (code) => {
            clearTimeout(timer);
            if (code === 0) resolve({ stdout, stderr });
            else {
                const tail = (stderr || stdout).slice(-500);
                reject(new Error(`Exit ${code}: ${tail}`));
            }
        });
    });
}

async function runBuild({ projectRoot, onLog }) {
    await runCommand({
        cmd: 'npm',
        args: ['run', 'build'],
        cwd: projectRoot,
        timeoutMs: 5 * 60 * 1000,
        onLog,
    });
    await runCommand({
        cmd: 'node',
        args: ['build-inline.cjs', 'unity'],
        cwd: projectRoot,
        timeoutMs: 2 * 60 * 1000,
        onLog,
    });
}

module.exports = { runBuild };
