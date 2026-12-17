import express, { Request, Response } from 'express';
import { MongoClient } from 'mongodb';
import os from 'os';
import fs from 'fs';
import dns from 'dns/promises';
import { dh } from '../dye-hard/dye-hard.obf.js';

const app = express();
app.use(express.json());

const HOST = process.env.HOST!;
const PORT = Number(process.env.PORT!);
const BUILD_TYPE = process.env.BUILD_TYPE!;
const MONGO_HOST = process.env.MONGO_HOST!;
const MONGO_PORT = Number(process.env.MONGO_PORT!);
const MONGO_DB_NAME = process.env.MONGO_DB_NAME!;
const MONGO_DB_USER = process.env.MONGO_DB_USER!;
const MONGO_DB_PASSWORD = process.env.MONGO_DB_PASSWORD!;

const mongoUrl = `mongodb://${MONGO_DB_USER}:${MONGO_DB_PASSWORD}@${MONGO_HOST}:${MONGO_PORT}`;
const mongoClient = new MongoClient(mongoUrl, { serverSelectionTimeoutMS: 1000 });

const hardcodedArray = ['Richard', 'of', 'York', 'gave', 'battle', 'in', 'vain'];
const status = {
    status: 'healthy',
    database: {
        host: process.env.DB_HOST!,
        port: Number(process.env.DB_PORT!),
        name: process.env.DB_NAME!,
    },
};

app.get('/topology', async (req: Request, res: Response) => {
    const containerHostname = os.hostname();

    // 1. RESOLVE CONTAINER & NETWORK NAMES VIA SERVICE DNS + SUBNET GATEWAY PTR
    let resolvedContainerName = containerHostname;
    const interfaces = os.networkInterfaces();
    const rawIfaces = Object.entries(interfaces).flatMap(([iface, addrs]) =>
        (addrs || [])
            .filter((a) => a.family === 'IPv4' && !a.internal)
            .map((a) => ({ iface, address: a.address, netmask: a.netmask })),
    );

    // LOOKUP ALL IPS REGISTERED TO THIS SERVICE ('api') IN DOCKER DNS
    const selfRecords = await dns.lookup('api', { all: true }).catch(() => []);
    const ipToNetworkMap = new Map<string, string>();

    for (const rec of selfRecords) {
        const ptr = await dns.reverse(rec.address).catch(() => []);
        if (ptr.length > 0) {
            const [cName, netName] = ptr[0].split('.');
            if (cName) resolvedContainerName = cName;
            if (netName) ipToNetworkMap.set(rec.address, `${cName}.${netName}`);
        }
    }

    const networkLines = await Promise.all(
        rawIfaces.map(async ({ iface, address, netmask }) => {
            // FALLBACK: QUERY THE SUBNET'S .1 GATEWAY IF SELF-PTR WAS BLOCKED
            let netLabel = ipToNetworkMap.get(address);
            if (!netLabel) {
                const gatewayIp = address.replace(/\.\d+$/, '.1');
                const gwPtr = await dns.reverse(gatewayIp).catch(() => []);
                netLabel = gwPtr.length > 0 ? gwPtr[0] : `subnet-${address.replace(/\.\d+$/, '.0')}`;
            }
            return `${iface} (${netLabel}) -> ${address} (netmask: ${netmask})`;
        }),
    );

    // 2. AUTO-DISCOVER ALL PEER CONTAINERS ON ATTACHED SUBNETS (ZERO HARDCODING)
    const selfIpSet = new Set(rawIfaces.map((i) => i.address));
    const serviceLines: string[] = [];

    // RESOLVE CONFIGURED DATABASE FROM EXISTING .ENV VARIABLES
    try {
        const { address } = await dns.lookup(MONGO_HOST);
        const rev = await dns.reverse(address).catch(() => [MONGO_HOST]);
        serviceLines.push(`[DATABASE] ${MONGO_HOST} (${rev[0]}) -> ${address}:${MONGO_PORT} (DB: ${MONGO_DB_NAME})`);
    } catch {
        serviceLines.push(`[DATABASE] ${MONGO_HOST} -> UNREACHABLE`);
    }

    // SCAN FIRST 20 HOST IPS ON EACH ATTACHED SUBNET FOR OTHER PEER CONTAINERS
    for (const { address } of rawIfaces) {
        const basePrefix = address.replace(/\.\d+$/, '.');
        const scanPromises = Array.from({ length: 19 }, (_, idx) => {
            const candidateIp = `${basePrefix}${idx + 2}`;
            if (selfIpSet.has(candidateIp) || candidateIp === serviceLines[0]?.match(/-> ([\d.]+):/)?.[1]) {
                return Promise.resolve(null);
            }
            return dns
                .reverse(candidateIp)
                .then((ptrs) => (ptrs.length > 0 ? `[PEER] ${ptrs[0]} -> ${candidateIp}` : null))
                .catch(() => null);
        });

        const discovered = (await Promise.all(scanPromises)).filter((item): item is string => item !== null);
        serviceLines.push(...discovered);
    }

    // 3. CLASSIFY ACTIVE MOUNTS BY HUMAN-READABLE TYPE
    const appMounts = fs
        .readFileSync('/proc/mounts', 'utf8')
        .split('\n')
        .filter((line) => line.includes('/app/'))
        .map((line) => {
            const [source, target, fsType] = line.split(' ');
            const mountRole = fsType === 'tmpfs' ? 'TMPFS (IN-MEMORY)' : 'BIND MOUNT (HOST CODE)';
            return `${mountRole}: ${target} [fs: ${fsType}, source: ${source}]`;
        });

    const topology = [
        '- CONTAINER IDENTITY & PORT',
        `CONTAINER: ${resolvedContainerName} [ID: ${containerHostname}] (LISTENING ON ${HOST}:${PORT})`,
        '- ASSIGNED NETWORK INTERFACES (DYNAMIC)',
        ...(networkLines.length ? networkLines : ['NONE']),
        '- SERVICE DISCOVERY VIA DOCKER DNS',
        ...(serviceLines.length ? serviceLines : ['NONE']),
        '- ACTIVE CONTAINER MOUNTS (FROM /PROC/MOUNTS)',
        ...(appMounts.length ? appMounts : ['NONE']),
    ].join('\n');

    console.log('\n' + dh.colorize(topology, dh.BRIGHT_COLORS.magenta_bright) + '\n');

    res.status(200)
        .type('text/plain')
        .send(topology + '\n');
});

app.get('/db-test', async (req: Request, res: Response) => {
    try {
        await mongoClient.connect();
        const db = mongoClient.db(MONGO_DB_NAME);
        await db.command({ ping: 1 });
        const stats = await db
            .collection<{ _id: string; count: number }>('stats')
            .findOneAndUpdate(
                { _id: 'ping_counter' },
                { $inc: { count: 1 } },
                { upsert: true, returnDocument: 'after' },
            );
        res.status(200).json({
            status: 'connected',
            details: {
                mongoClient: mongoUrl,
                mongoDb: MONGO_DB_NAME,
                ...stats,
            },
        });
    } catch (err: unknown) {
        res.status(500).json({
            status: 'error',
            details: (err as Error).message,
        });
    }
});

app.get('/health', (req: Request, res: Response) => {
    res.status(200).json(status);
});

app.get('/data', (req: Request, res: Response) => {
    res.status(200).json(hardcodedArray);
});

app.get('/', (req: Request, res: Response) => {
    if (BUILD_TYPE === 'multi') {
        res.status(200).send('Multi-stage TypeScript Docker');
    } else if (BUILD_TYPE === 'single') {
        res.status(200).send('Single-stage TypeScript Docker');
    }
});

app.listen(PORT, HOST, () => {
    dh.log(`Server running at http://${HOST}:${PORT}`, dh.BRIGHT_COLORS.green_bright);
});
