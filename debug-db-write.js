const path = require('path');
const db = require('./lib/db.js');
(async () => {
  try {
    const updated = await db.updateUserProfile('user-you', { displayName: 'YouWriteTest', bio: 'Check', location: 'Check' });
    console.log('updated', updated);
    const fs = require('fs');
    const dbFile = path.join(process.cwd(), '.data', 'db.json');
    const data = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
    console.log('file user', data.users.find((u) => u.id === 'user-you'));
  } catch (err) {
    console.error(err);
  }
})();