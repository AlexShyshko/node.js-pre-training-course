import { execSync, spawn } from 'node:child_process';
import path from 'node:path';
import { createClient } from 'redis';
import { dh } from '../../../../dye-hard/dye-hard.obf.js';

export const redisClient = createClient({
    url: process.env.REDIS_URL,
});

redisClient.on('error', (error) => {
    dh.log(`Redis Client Error: ${(error as Error).message}`, dh.COLORS.yellow, dh.BACKGROUNDS.red_bgc);
});

export function startRedisService(): void {
    try {
        if (process.platform === 'win32') {
            execSync('wsl.exe -d Ubuntu -u root -- service redis-server start', {
                stdio: 'ignore',
            });

            spawn(
                'wsl.exe',
                ['-d', 'Ubuntu', '--', 'sh', '-c', 'pgrep -x sleep >/dev/null || exec sleep infinity'],
                {
                    detached: true,
                    stdio: 'ignore',
                },
            ).unref();
        } else if (process.platform === 'darwin') {
            execSync('brew services start redis', { stdio: 'inherit' });
        } else {
            execSync('sudo service redis-server start', { stdio: 'inherit' });
        }
    } catch (error) {
        console.warn('Could not auto-start Redis service:', (error as Error).message);
    }
}

export function stopRedisService(): void {
    if (process.platform === 'win32') {
        execSync('wsl.exe -d Ubuntu -u root -- service redis-server stop && wsl.exe --terminate Ubuntu', {
            stdio: 'inherit',
        });
    } else if (process.platform === 'darwin') {
        execSync('brew services stop redis', { stdio: 'inherit' });
    } else {
        execSync('sudo service redis-server stop', { stdio: 'inherit' });
    }
}

export function pingRedisService(): void {
    const cmd = process.platform === 'win32' ? 'wsl.exe -d Ubuntu -- redis-cli ping' : 'redis-cli ping';
    execSync(cmd, { stdio: 'inherit' });
}

export async function connectRedis(): Promise<void> {
    if (!redisClient.isOpen) {
        startRedisService();
        await redisClient.connect();
    }
}

const isDirectRun = Boolean(
    process.argv[1] && path.basename(process.argv[1]).startsWith('redis.'), // <-- CHANGED
);

if (isDirectRun) {
    const action = process.argv[2];
    if (action === 'start') startRedisService();
    else if (action === 'stop') stopRedisService();
    else if (action === 'ping') pingRedisService();
}