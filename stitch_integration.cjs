const { execSync } = require('child_process');
const https = require('https');
const fs = require('fs');
const url = require('url');

const STITCH_URL = 'https://stitch.googleapis.com/mcp';
const PROJECT_NAME = 'HR-Nexus-Designs-' + Date.now();
// const DESIGN_FILE = 'd:\\cb-hr-gpt\\DESIGN.md';
// Assuming current working dir is d:\cb-hr-gpt, use relative path or absolute if needed.
const DESIGN_FILE = 'DESIGN.md';

// MENUS configuration
const MENUS = [
    {
        name: 'Dashboard',
        desc: 'Overview of company stats, pending tasks, and recent activities. Light, clean interface.',
    },
    { name: 'Organization Chart', desc: 'Tree visualization of departments. White background, clear hierarchy lines.' },
    { name: 'Evaluation Form', desc: 'Detailed form for employee review. Focus on readability and ample whitespace.' },
    { name: 'KPI Library', desc: 'Searchable list of performance indicators. Clean table layout.' },
];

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
                    const parsed = JSON.parse(data);
                    resolve(parsed);
                } catch (e) {
                    // Check if data is text error
                    if (data.includes('Stitch API') || data.includes('project')) {
                        reject(new Error('API Error: ' + data));
                    } else {
                        reject(new Error('JSON Parse Error: ' + e.message + ' Data: ' + data));
                    }
                }
            });
        });
        req.write(body);
        req.end();
    });
}

function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
}

async function getDesignSystem() {
    try {
        return fs.readFileSync(DESIGN_FILE, 'utf8');
    } catch (e) {
        console.error('Failed to read DESIGN.md:', e.message);
        return 'Visual Style: Clean Light Theme. Primary Color: Blue.';
    }
}

(async () => {
    console.log('Starting Stitch Integration Script...');
    const designSystem = await getDesignSystem();

    // 1. Loop until Create Project succeeds (handling API propagation)
    let stitchProjectId = null;
    let attempts = 0;
    while (!stitchProjectId && attempts < 20) {
        // Try for ~10 minutes (30s * 20)
        attempts++;
        console.log(`[Attempt ${attempts}] Creating Stitch Project...`);
        try {
            const createRes = await callStitch(
                'tools/call',
                {
                    name: 'create_project',
                    arguments: { displayName: PROJECT_NAME },
                },
                1000 + attempts
            );

            // Check if error is "API not used"
            const resString = JSON.stringify(createRes);
            if (resString.includes('Stitch API has not been used')) {
                console.log('API not ready yet. Waiting 30s...');
                await sleep(30000);
                continue;
            }

            // If successful or different error, try to list projects to verify
            console.log('Create Project Request Sent. Checking project list to confirm...');

            const listRes = await callStitch(
                'tools/call',
                {
                    name: 'list_projects',
                    arguments: { filter: 'view=owned' },
                },
                2000 + attempts
            );

            if (listRes.result && listRes.result.content && listRes.result.content[0].text) {
                const text = listRes.result.content[0].text;
                let data;
                try {
                    data = JSON.parse(text);
                } catch (parseErr) {
                    console.log('List response content is not JSON (likely error message):', text.substring(0, 100));
                    // Allow loop to continue and wait
                    throw new Error('API Error in content: ' + text);
                }

                // Support both { projects: [...] } and direct array if applicable
                const projects = data.projects || data;
                if (Array.isArray(projects) && projects.length > 0) {
                    // Get the most recent one (assuming order or check name)
                    // Format: projects/{id}
                    const rawName = projects[0].name;
                    stitchProjectId = rawName.split('/').pop();
                    console.log(`SUCCESS: Found Project ID: ${stitchProjectId}`);
                    break;
                }
            }

            console.log('Project not found in list yet. Waiting 10s...');
            await sleep(10000);
        } catch (e) {
            console.error('Error during init:', e);
            const errStr = e.toString() + (typeof e === 'object' ? JSON.stringify(e) : '');
            if (errStr.includes('Stitch API') || errStr.includes('Wait a few minutes')) {
                console.log('API Enablement still propagating. Waiting 30s...');
                await sleep(30000);
            } else {
                console.log('Unknown error. Waiting 10s...');
                await sleep(10000);
            }
        }
    }

    if (!stitchProjectId) {
        console.error('Failed to initialize project after multiple attempts.');
        return;
    }

    // 2. Parallel Generation
    console.log(`Starting Generation for ${MENUS.length} screens on Project ${stitchProjectId}...`);

    // Save ID for other scripts
    fs.writeFileSync('stitch_project_id.txt', stitchProjectId);

    const promises = MENUS.map((menu, i) => {
        const prompt = `
Generate a High-Fidelity React Component for "${menu.name}".
Design System:
${designSystem}
Return ONLY the code.
`;
        return callStitch(
            'tools/call',
            {
                name: 'generate_screen_from_text',
                arguments: { projectId: stitchProjectId, prompt, deviceType: 'DESKTOP' },
            },
            5000 + i
        ).then((res) => {
            console.log(`> Request Sent for ${menu.name}.`);
            return res;
        });
    });

    await Promise.all(promises);
    console.log("All generation requests sent. Run 'check_screens.cjs' to monitor results.");
})();
