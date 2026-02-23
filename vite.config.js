import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';

// Simple API plugin: reads/writes JSON files in ./data/
function apiPlugin() {
    const dataDir = path.resolve(process.cwd(), 'data');

    function readJSON(filename) {
        const filepath = path.join(dataDir, filename);
        try {
            return JSON.parse(fs.readFileSync(filepath, 'utf-8'));
        } catch {
            return null;
        }
    }

    function writeJSON(filename, data) {
        const filepath = path.join(dataDir, filename);
        fs.mkdirSync(dataDir, { recursive: true });
        fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf-8');
    }

    return {
        name: 'api-plugin',
        configureServer(server) {
            // Parse JSON body helper
            function parseBody(req) {
                return new Promise((resolve) => {
                    let body = '';
                    req.on('data', chunk => body += chunk);
                    req.on('end', () => {
                        try { resolve(JSON.parse(body)); }
                        catch { resolve(null); }
                    });
                });
            }

            function sendJSON(res, data) {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(data));
            }

            server.middlewares.use(async (req, res, next) => {
                // --- Vocabulary ---
                if (req.url === '/api/vocab' && req.method === 'GET') {
                    sendJSON(res, readJSON('vocab.json') || []);
                    return;
                }
                if (req.url === '/api/vocab' && req.method === 'POST') {
                    const vocab = await parseBody(req);
                    if (vocab) writeJSON('vocab.json', vocab);
                    sendJSON(res, { ok: true });
                    return;
                }

                // --- Progress ---
                if (req.url === '/api/progress' && req.method === 'GET') {
                    sendJSON(res, readJSON('progress.json') || {});
                    return;
                }
                if (req.url === '/api/progress' && req.method === 'POST') {
                    const progress = await parseBody(req);
                    if (progress) writeJSON('progress.json', progress);
                    sendJSON(res, { ok: true });
                    return;
                }

                next();
            });
        }
    };
}

export default defineConfig({
    plugins: [apiPlugin()],
});
