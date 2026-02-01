const fs = require('fs');
const https = require('https');
const path = require('path');

const OUTPUT_DIR = 'stitch_output';
const CODE_DIR = path.join(OUTPUT_DIR, 'code');

if (!fs.existsSync(CODE_DIR)) {
    fs.mkdirSync(CODE_DIR);
}

// Function to download file from URL
function downloadFile(url, dest) {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(dest);
        https
            .get(url, (response) => {
                if (response.statusCode >= 400) {
                    reject(new Error(`Failed to download: ${response.statusCode}`));
                    return;
                }
                response.pipe(file);
                file.on('finish', () => {
                    file.close();
                    resolve();
                });
            })
            .on('error', (err) => {
                fs.unlink(dest, () => {});
                reject(err);
            });
    });
}

// Main processing
(async () => {
    console.log('Scanning stitch_output for metadata...');
    const files = fs.readdirSync(OUTPUT_DIR).filter((f) => f.endsWith('.json'));

    for (const file of files) {
        const filePath = path.join(OUTPUT_DIR, file);
        const content = fs.readFileSync(filePath, 'utf8');
        try {
            const json = JSON.parse(content);
            const variantName = path.basename(file, '.json');

            // Navigate schema to find downloadUrl
            // Path: result.structuredContent.outputComponents[0].design.screens[0].htmlCode.downloadUrl
            let downloadUrl = null;
            try {
                const components = json.result?.structuredContent?.outputComponents;
                if (components && components.length > 0) {
                    const screens = components[0].design?.screens;
                    if (screens && screens.length > 0) {
                        downloadUrl = screens[0].htmlCode?.downloadUrl;
                    }
                }
            } catch (e) {
                console.error(`Error parsing schema for ${file}:`, e);
            }

            if (downloadUrl) {
                const destPath = path.join(CODE_DIR, `${variantName}.html`); // Stitch usually returns HTML/React in HTML wrappers
                console.log(`Downloading code for ${variantName}...`);
                await downloadFile(downloadUrl, destPath);
                console.log(`> Saved to ${destPath}`);
            } else {
                console.log(`No download URL found in ${file}.`);
            }
        } catch (e) {
            console.error(`Failed to process ${file}:`, e.message);
        }
    }
    console.log('All downloads completed.');
})();
