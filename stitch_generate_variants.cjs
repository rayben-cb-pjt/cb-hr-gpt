const { execSync } = require('child_process');
const https = require('https');
const fs = require('fs');
const url = require('url');

const STITCH_URL = 'https://stitch.googleapis.com/mcp';
const PROJECT_ID_FILE = 'stitch_project_id.txt';

// MENUS configuration
const MENUS = [{ name: 'Login Page', variants: ['A', 'B', 'C'] }];

const STYLES = {
    A: 'Standard Corporate: Clean, professional, white background, corporate blue accents, sharp borders. Focus on clarity and trust.',
    B: 'Modern Creative: Soft gradients, rounded corners, glassmorphism impacts, vibrant secondary colors. High-end modern SaaS look.',
    C: 'Data Dense: High information density, compact tables, dark sidebar, focus on analytics and metrics. Dashboard-style layout for power users.',
    D: 'Minimalist Focus: Extreme minimalism, lots of whitespace, elegant typography (Inter/Roboto), monochromatic palette with one accent color. Distraction-free.',
};

function getToken() {
    try {
        return execSync('gcloud auth print-access-token', { encoding: 'utf8', shell: true }).trim();
    } catch (e) {
        return null;
    }
}

function callStitch(method, params, id) {
    const token = getToken();
    return new Promise((resolve, reject) => {
        const body = JSON.stringify({ jsonrpc: '2.0', method, params, id });
        const parsedUrl = url.parse(STITCH_URL);
        const options = {
            hostname: parsedUrl.hostname,
            path: parsedUrl.path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token,
                'X-Goog-User-Project': 'cb-hr-4b503',
            },
        };
        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', (d) => (data += d));
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    reject(data);
                }
            });
        });
        req.write(body);
        req.end();
    });
}

async function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
}

(async () => {
    if (!fs.existsSync(PROJECT_ID_FILE)) {
        console.log('No ID file.');
        return;
    }
    const projectId = fs.readFileSync(PROJECT_ID_FILE, 'utf8').trim();
    console.log(`Generating Variants for Project: ${projectId}`);

    // Create output directory for metadata
    if (!fs.existsSync('stitch_output')) fs.mkdirSync('stitch_output');

    let requestCount = 0;

    for (const menu of MENUS) {
        for (const variant of menu.variants) {
            requestCount++;
            const styleDesc = STYLES[variant];
            const prompt = `
Generate a High-Fidelity React Component for "${menu.name}".
Style Variant ${variant}: ${styleDesc}
Use Tailwind CSS.
Requirements:
- Fully responsive
- Interactive hover states
- Use semantic HTML
- Mock realistic data
Return ONLY the code.
`;
            console.log(`[${requestCount}] Generating ${menu.name} - Variant ${variant}...`);

            try {
                // Sequential to be safe with rate limits or confusion
                const res = await callStitch(
                    'tools/call',
                    {
                        name: 'generate_screen_from_text',
                        arguments: { projectId: projectId, prompt: prompt, deviceType: 'DESKTOP' },
                    },
                    1000 + requestCount
                );

                // Save meta response to file to process later (downloading takes time)
                const metaFile = `stitch_output/${menu.name.replace(/ /g, '_')}_${variant}.json`;
                fs.writeFileSync(metaFile, JSON.stringify(res, null, 2));
                console.log(`> Meta saved to ${metaFile}`);
            } catch (e) {
                console.error(`Error generating ${menu.name} ${variant}:`, e.message);
            }

            // Wait a bit between requests
            await sleep(5000);
        }
    }

    console.log("All requests completed. Run 'download_variants.cjs' to fetch the actual code.");
})();
