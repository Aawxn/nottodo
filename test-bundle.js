const http = require('http');
const req = http.request({
  hostname: 'localhost', port: 8081,
  path: '/index.bundle?platform=android&dev=true&minify=false',
  timeout: 300000
}, (res) => {
  let len = 0;
  res.on('data', (c) => { len += c.length; });
  res.on('end', () => {
    if (res.statusCode === 200) console.log('SUCCESS! Bundle size:', len, 'bytes');
    else console.log('HTTP', res.statusCode);
  });
});
req.on('error', (e) => console.log('Error:', e.message));
req.end();
console.log('Requesting bundle...');
