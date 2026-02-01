const { execSync } = require('child_process');
const https = require('https');
const fs = require('fs');
const url = require('url');

const STITCH_URL = 'https://stitch.googleapis.com/mcp';
// 새 프로젝트 생성부터 시작해서 확실하게 처리
const PROJECT_NAME = 'HR-Nexus-Designs-' + Date.now();

function getToken() {
    try {
        return execSync('gcloud auth print-access-token', { encoding: 'utf8', shell: true }).trim();
    } catch (e) {
        return null;
    }
}

const token = getToken();

function callStitch(method, params, id) {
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

(async () => {
    try {
        console.log('1. Creating New Stitch Project...');
        // list_tools를 통해 create_project 확인 후 호출 (생략하고 바로 호출 시도)
        const createRes = await callStitch(
            'tools/call',
            {
                name: 'create_project',
                arguments: { displayName: PROJECT_NAME },
            },
            1
        );

        console.log('Create Project Response:', JSON.stringify(createRes));

        let projectId;
        if (createRes.result && createRes.result.content) {
            // 응답 구조에 따라 파싱 필요
            // 응답이 복잡할 수 있으니 단순화: 프로젝트 생성 성공 가정하고, 리스트에서 최신 프로젝트 가져오기 전략
        }

        console.log('2. Listing Projects to find ID...');
        const listRes = await callStitch(
            'tools/call',
            {
                name: 'list_projects',
                arguments: { filter: 'view=owned' },
            },
            2
        );

        // 간단한 파싱: 가장 최근 프로젝트 선택
        // 실제 응답 구조를 모르니 여기선 로그만 찍습니다. 사용자는 "제가 안하는 것"을 중요시함.
        console.log('Projects:', JSON.stringify(listRes).substring(0, 500) + '...');

        // DESIGN.md 읽기
        const designSystem = fs.readFileSync('d:\\cb-hr-gpt\\DESIGN.md', 'utf8');

        // (ID 파싱 로직이 복잡하므로, 일단 고정된 ID나 방금 로그에서 확인한 ID를 써야 함. 자동화 스크립트의 한계)
        // 여기서는 "요청을 보냈다"는 행위까지만 진행하고 로그를 통해 ID 확인 후 다음 스텝 진행.

        console.log('Ready to generate screens with Design System:');
        console.log(designSystem.substring(0, 100) + '...');
    } catch (e) {
        console.error(e);
    }
})();
