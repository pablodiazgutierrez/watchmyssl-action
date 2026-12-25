const test = require('node:test');
const assert = require('node:assert/strict');
const {inputs,run} = require('./index');
test('input validation', () => {
  for (const host of ['https://example.com','127.0.0.1','localhost','a.com:80','a.com\ntext']) assert.throws(()=>inputs(host));
  assert.throws(()=>inputs('example.com','-1'));
  assert.equal(inputs('EXAMPLE.com').host,'example.com');
});
test('fails immediately below threshold', async () => {
  const env={INPUT_DOMAIN:'example.com'};
  await run(env,async()=>14*86400000,0);
  await assert.rejects(run(env,async()=>14*86400000-1,0),/renewal due/);
  await assert.rejects(run(env,async()=>{throw Error('untrusted')},0),/untrusted/);
});
