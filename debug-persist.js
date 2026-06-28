const fetch = globalThis.fetch || require('node-fetch');
(async () => {
  try {
    const login = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: 'pass' }),
    });
    const cookies = login.headers.raw ? login.headers.raw()['set-cookie'] : login.headers.get('set-cookie');
    console.log('LOGIN status', login.status);
    console.log('LOGIN cookies', cookies);

    const payload = { displayName: 'YouPersistTest', location: 'Persist', bio: 'Persisted' };
    const update = await fetch('http://localhost:3000/api/users/me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', cookie: Array.isArray(cookies) ? cookies.join('; ') : cookies || '' },
      body: JSON.stringify(payload),
    });
    console.log('UPDATE status', update.status);
    console.log('UPDATE body', await update.text());

    const sessionAfter = await fetch('http://localhost:3000/api/auth/session', {
      headers: { cookie: Array.isArray(cookies) ? cookies.join('; ') : cookies || '' },
    });
    console.log('SESSION AFTER status', sessionAfter.status);
    console.log('SESSION AFTER body', await sessionAfter.text());

    const getMe = await fetch('http://localhost:3000/api/users/me', {
      headers: { cookie: Array.isArray(cookies) ? cookies.join('; ') : cookies || '' },
    });
    console.log('GET /api/users/me status', getMe.status);
    console.log('GET /api/users/me body', await getMe.text());
  } catch (err) {
    console.error('ERROR', err);
  }
})();