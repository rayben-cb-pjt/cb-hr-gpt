const { execSync } = require('child_process');
const https = require('https');
const url = require('url');

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || 'cb-hr-4b503';
const STITCH_URL = 'https://stitch.googleapis.com/mcp';

function log(msg) {
    process.stderr.write(`[Bridge] ${msg}\n`);
}

function getToken() {
    try {
        // Using shell: true is critical for Windows to find gcloud.cmd/ps1
        return execSync('gcloud auth print-access-token', { encoding: 'utf8', shell: true }).trim();
    } catch (e) {
        log('Failed to get token: ' + e.message);
        return null;
    }
}

let currentToken = getToken();
if (currentToken) {
    log('Initial token acquired.');
} else {
    log('CRITICAL: Could not acquire initial token. Ensure gcloud is logged in.');
}

// Refresh token every 45 minutes
setInterval(
    () => {
        const newToken = getToken();
        if (newToken) {
            currentToken = newToken;
            log('Token refreshed.');
        }
    },
    45 * 60 * 1000
);

let buffer = '';
process.stdin.on('data', (chunk) => {
    buffer += chunk.toString();

    // MCP stdio protocol usually uses line-delimited JSON
    let boundary = buffer.indexOf('\n');
    while (boundary !== -1) {
        const line = buffer.slice(0, boundary).trim();
        buffer = buffer.slice(boundary + 1);
        if (line) {
            forwardMessage(line);
        }
        boundary = buffer.indexOf('\n');
    }
});

function forwardMessage(jsonStr) {
    if (!currentToken) {
        currentToken = getToken();
        if (!currentToken) return;
    }

    const parsedUrl = url.parse(STITCH_URL);
    const options = {
        hostname: parsedUrl.hostname,
        path: parsedUrl.path,
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + currentToken,
            'X-Goog-User-Project': PROJECT_ID,
        },
    };

    const req = https.request(options, (res) => {
        let resData = '';
        res.on('data', (d) => {
            resData += d;
        });
        res.on('end', () => {
            if (res.statusCode === 200) {
                process.stdout.write(resData + '\n');
            } else {
                log(`API Error: ${res.statusCode} - ${resData}`);
                if (res.statusCode === 401) {
                    currentToken = getToken(); // Potential expiration
                }
            }
        });
    });

    req.on('error', (e) => {
        log('Request error: ' + e.message);
    });

    req.write(jsonStr);
    req.end();
}

log('Stitch Bridge started. Ready for MCP requests.');
