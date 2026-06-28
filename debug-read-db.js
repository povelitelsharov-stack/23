const fs = require('fs');
const path = require('path');
const dbPath = path.join(process.cwd(), '.data', 'db.json');
const raw = fs.readFileSync(dbPath, 'utf8');
const data = JSON.parse(raw);
const user = data.users.find((u) => u.id === 'user-you');
console.log(JSON.stringify(user, null, 2));