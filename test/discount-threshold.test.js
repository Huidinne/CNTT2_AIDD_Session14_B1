// Bug ticket #7: "Từ 5 kg được giảm 10%" - an order of exactly 5 kg must get the discount.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {after, before, test} from 'node:test';
import {createTempDir, startServer} from './helpers/start-server.js';

let temp;
let server;
before(async () => {
  temp = createTempDir();
  server = await startServer(join(temp.dir, 'test.db'));
});
after(async () => {
  await server?.stop();
  temp?.remove();
});

const cases = [
  ['wash', 4.9, 73500],
  ['wash', 5, 67500],
  ['wash', 5.1, 68850],
  ['wash_dry', 3, 60000],
  ['wash_dry', 5, 90000],
  ['wash_dry', 7, 126000],
  ['wash_iron', 5, 135000],
  ['wash_iron', 10, 270000],
];

for (const [service, weight, expectedTotal] of cases) {
  test(`${service} ${weight} kg is saved as ${expectedTotal}`, async () => {
    const res = await server.post('/api/orders', {customer: 'Test', phone: '0901000999', service, weight});
    assert.equal(res.status, 201);
    assert.equal(res.data.total, expectedTotal);
  });
}
