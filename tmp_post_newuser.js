const http = require('http');
const email = `test_${Date.now()}@example.com`;
const data = JSON.stringify({
    email,
    password: 'longpassword',
    phone: '0123456789',
    type: 'INDIVIDUAL',
});

const options = {
    hostname: 'localhost',
    port: 4000,
    path: '/api/auth/register',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data),
    },
};

const req = http.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => (body += chunk));
    res.on('end', () => {
        console.log('EMAIL', email);
        console.log('STATUS', res.statusCode);
        console.log('BODY', body);
    });
});

req.on('error', (e) => console.error('ERROR', e));
req.write(data);
req.end();
