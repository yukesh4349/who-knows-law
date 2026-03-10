
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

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

// Log first 4 chars for verification
console.log(`API Key detected: ${apiKey.substring(0, 4)}...`);

const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
    const modelsToTest = [
        "gemini-1.5-flash",
        "gemini-pro"
    ];

    console.log(`Checking ${modelsToTest.length} models...`);

    for (const modelName of modelsToTest) {
        try {
            const m = genAI.getGenerativeModel({ model: modelName });
            await m.generateContent("test");
            console.log(`[YES] ${modelName} is WORKING.`);
        } catch (e) {
            console.log(`[NO] ${modelName}:`);
            console.log(e.message); // Log full error
        }
    }
}

listModels();
