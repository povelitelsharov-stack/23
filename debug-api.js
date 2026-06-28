const fs = require('fs');
const path = require('path');
(async () => {
  const login = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'test@example.com', password: 'pass' }),
  });
  const cookie = login.headers.get('set-cookie');
  console.log('cookie', cookie);
  const payload = { displayName: 'YouFreshTest', location: 'Fresh', bio: 'Fresh' };
  const update = await fetch('http://localhost:3000/api/users/me', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', cookie },
    body: JSON.stringify(payload),
  });
  console.log('update status', update.status);
  const body = await update.text();
  console.log('update body', body);
  const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), '.data', 'db.json'), 'utf8'));
  const user = data.users.find((u) => u.id === 'user-you');
  console.log('db user', user);
})();