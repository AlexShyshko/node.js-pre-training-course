import http from 'node:http';
import { dh } from './dye-hard/dye-hard.obf.js';

const HOST = process.env.HOST;
const PORT = process.env.PORT;

const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Hello Docker!\n');
});

server.listen(PORT, HOST, () => {
    dh.log(`Server running at http://${HOST}:${PORT}`, dh.BRIGHT_COLORS.green_bright);
});