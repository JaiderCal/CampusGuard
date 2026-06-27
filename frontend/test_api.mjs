import fs from 'fs';
import path from 'path';

const envMap = {};
const envStr = fs.readFileSync(path.resolve('./.env'), 'utf8');
envStr.split('\n').forEach(line => {
    const [k, v] = line.split('=');
    if (k && v) envMap[k.trim()] = v.trim();
});

const token = envMap['ACCESS_TOKEN'];
fetch('http://localhost:8000/api/v1/admin/areas', {
    headers: { 'Authorization': `Bearer ${token}` }
})
.then(r => r.json())
.then(data => console.log(JSON.stringify(data, null, 2)))
.catch(console.error);
