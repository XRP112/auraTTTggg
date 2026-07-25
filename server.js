const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = __dirname;

// In-Memory & File Persistence Store for Users, Admin Logs & Questions
const DB_USERS_FILE = path.join(__dirname, 'db_users.json');
const DB_LOGS_FILE = path.join(__dirname, 'db_logs.json');
const DB_QUESTIONS_FILE = path.join(__dirname, 'db_questions.json');

let globalUsers = [];
let globalLogs = [];
let globalQuestions = [];

// Load initial DB files if present
try {
    if (fs.existsSync(DB_USERS_FILE)) {
        globalUsers = JSON.parse(fs.readFileSync(DB_USERS_FILE, 'utf8'));
    }
    if (fs.existsSync(DB_LOGS_FILE)) {
        globalLogs = JSON.parse(fs.readFileSync(DB_LOGS_FILE, 'utf8'));
    }
    if (fs.existsSync(DB_QUESTIONS_FILE)) {
        globalQuestions = JSON.parse(fs.readFileSync(DB_QUESTIONS_FILE, 'utf8'));
    }
} catch (e) {
    console.log('DB init:', e);
}

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.json': 'application/json; charset=utf-8'
};

const server = http.createServer((req, res) => {
    // CORS Headers for All Requests
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, DELETE');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    let reqUrl = req.url.split('?')[0].split('#')[0];

    // API ENDPOINT 1: GET /api/users
    if (req.method === 'GET' && reqUrl === '/api/users') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(globalUsers));
        return;
    }

    // API ENDPOINT 2: POST /api/users
    if (req.method === 'POST' && reqUrl === '/api/users') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            try {
                const incomingUsers = JSON.parse(body);
                if (Array.isArray(incomingUsers)) {
                    incomingUsers.forEach(nu => {
                        const idx = globalUsers.findIndex(u => u.id === nu.id);
                        if (idx !== -1) {
                            globalUsers[idx] = nu;
                        } else {
                            globalUsers.push(nu);
                        }
                    });
                    fs.writeFileSync(DB_USERS_FILE, JSON.stringify(globalUsers, null, 2));
                }
                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ status: 'ok', count: globalUsers.length }));
            } catch (e) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
        return;
    }

    // API ENDPOINT 3: GET /api/logs
    if (req.method === 'GET' && reqUrl === '/api/logs') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(globalLogs));
        return;
    }

    // API ENDPOINT 4: POST /api/logs
    if (req.method === 'POST' && reqUrl === '/api/logs') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            try {
                const incomingLogs = JSON.parse(body);
                if (Array.isArray(incomingLogs)) {
                    globalLogs = incomingLogs;
                    fs.writeFileSync(DB_LOGS_FILE, JSON.stringify(globalLogs, null, 2));
                }
                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ status: 'ok' }));
            } catch (e) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
        return;
    }

    // API ENDPOINT 5: GET /api/questions
    if (req.method === 'GET' && reqUrl === '/api/questions') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(globalQuestions));
        return;
    }

    // API ENDPOINT 6: POST /api/questions
    if (req.method === 'POST' && reqUrl === '/api/questions') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            try {
                const incomingQuestions = JSON.parse(body);
                if (Array.isArray(incomingQuestions)) {
                    globalQuestions = incomingQuestions;
                    fs.writeFileSync(DB_QUESTIONS_FILE, JSON.stringify(globalQuestions, null, 2));
                }
                res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
                res.end(JSON.stringify({ status: 'ok', count: globalQuestions.length }));
            } catch (e) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid JSON' }));
            }
        });
        return;
    }

    // STATIC FILE SERVING
    if (reqUrl === '/') reqUrl = '/index.html';
    const filePath = path.join(PUBLIC_DIR, reqUrl);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'text/plain';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 Not Found');
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content);
        }
    });
});

server.listen(PORT, () => {
    console.log(`AURA Realtime Server & Database running on port ${PORT}`);
});
