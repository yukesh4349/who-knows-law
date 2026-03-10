
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import https from 'https';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, '.env.local');

let apiKey = '';
if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf-8');
    const lines = content.split('\n');
    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith('VITE_GEMINI_API_KEY_1=')) {
            apiKey = trimmed.split('=')[1].trim().replace(/^['"]|['"]$/g, '');
            break;
        }
    }
}

if (!apiKey) {
    console.error("No API KEY found");
    process.exit(1);
}

const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        if (res.statusCode === 200) {
            const response = JSON.parse(data);
            if (response.models) {
                const modelNames = response.models.map(m => m.name.replace('models/', ''));
                const filePath = path.join(__dirname, 'models.json');
                fs.writeFileSync(filePath, JSON.stringify(modelNames, null, 2));
                console.log(`Saved ${modelNames.length} models to models.json`);
            } else {
                console.log("No models found.");
            }
        } else {
            console.error(`Error ${res.statusCode}:`, data.substring(0, 500));
        }
    });
}).on("error", (err) => {
    console.error("Network Error:", err.message);
});
