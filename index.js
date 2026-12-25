'use strict';
const tls = require('node:tls');
const fs = require('node:fs');
const {isIP} = require('node:net');

function inputs(domain = '', days = '14') {
  const host = domain.trim().toLowerCase();
  if (host.length > 253 || isIP(host) || !/^[a-z]{2,63}$/.test(host.split('.').at(-1)) ||
      !host.includes('.') || host.split('.').some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label))) {
    throw Error('Set domain to a fully qualified DNS hostname without a port or path.');
  }
  if (!/^[0-9]{1,3}$/.test(days)) throw Error('Set days to an integer from 0 to 999.');
  return {host, days: Number(days)};
}

function check(host) {
  return new Promise((resolve, reject) => {
    const socket = tls.connect({host, port:443, servername:host, rejectUnauthorized:true});
    const timer = setTimeout(() => socket.destroy(Error('TLS check timed out')), 15000);
    socket.once('error', reject);
    socket.once('close', () => clearTimeout(timer));
    socket.once('secureConnect', () => {
      const expiry = Date.parse(socket.getPeerCertificate().valid_to);
      socket.destroy();
      if (!Number.isFinite(expiry)) reject(Error('Missing certificate expiry'));
      else resolve(expiry);
    });
  });
}

async function run(env, readExpiry = check, now = Date.now()) {
  const {host, days} = inputs(env.INPUT_DOMAIN, env.INPUT_DAYS);
  const expiry = await readExpiry(host);
  const remaining = Math.floor((expiry - now) / 86400000);
  const iso = new Date(expiry).toISOString();
  if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, 'days-left='+remaining+'\nexpires='+iso+'\n');
  console.log(host+' expires '+iso+' ('+remaining+' complete days left)');
  if (remaining < days) throw Error('Certificate renewal due for '+host);
}
module.exports = {inputs, run};
if (require.main === module) run(process.env).catch(error => {
  console.error('Certificate check failed: '+error.message.replace(/[\r\n]/g, ' '));
  process.exitCode = 1;
});
