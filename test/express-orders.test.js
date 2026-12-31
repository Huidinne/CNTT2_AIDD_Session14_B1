// Change request: express orders ("Giặt gấp").
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {after, before, describe, test} from 'node:test';
import {createTempDir, startServer} from './helpers/start-server.js';

const newOrder = {customer: 'Test', phone: '0901000999', service: 'wash_dry', weight: 3};

function localDate(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

describe('creating orders', () => {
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

  const expressCases = [
    ['wash_dry', 3, 78000],
    ['wash_dry', 4.9, 127400],
    ['wash_dry', 5, 117000],
    ['wash', 5, 87750],
    ['wash_iron', 2, 78000],
  ];
  for (const [service, weight, expectedTotal] of expressCases) {
    test(`express ${service} ${weight} kg costs ${expectedTotal}, due today`, async () => {
      const {status, data} = await server.post('/api/orders', {...newOrder, service, weight, express: true});
      assert.equal(status, 201);
      assert.equal(data.total, expectedTotal);
      assert.equal(data.express, true);
      assert.equal(data.receivedDate, localDate(0));
      assert.equal(data.pickupDate, localDate(0));
    });
  }

  for (const [label, extra] of [['missing', {}], ['false', {express: false}], ['null', {express: null}]]) {
    test(`express ${label} is a normal order, due in 2 days`, async () => {
      const {status, data} = await server.post('/api/orders', {...newOrder, ...extra});
      assert.equal(status, 201);
      assert.equal(data.total, 60000);
      assert.equal(data.express, false);
      assert.equal(data.pickupDate, localDate(2));
    });
  }

  test('a non-boolean express value is rejected, nothing is saved', async () => {
    const countBefore = (await server.get('/api/orders')).data.length;
    const {status} = await server.post('/api/orders', {...newOrder, express: 'true'});
    assert.equal(status, 400);
    assert.equal((await server.get('/api/orders')).data.length, countBefore);
  });

  test('express is kept in the list and after a status change', async () => {
    const {data: created} = await server.post('/api/orders', {...newOrder, express: true});
    const {data: moved} = await server.post(`/api/orders/${created.id}/status`, {status: 'washing'});
    assert.equal(moved.express, true);
    const {data: orders} = await server.get('/api/orders');
    assert.equal(orders.find((order) => order.id === created.id).express, true);
  });
});

describe('opening a database made by the previous version', () => {
  const legacyRows = [
    [1, 'Cô Lan', '0901000001', 'wash', 3, 45000, 'delivered', '2026-04-01', '2026-04-03', '2026-04-03'],
    [2, 'Chị Hạnh', '0901000444', 'wash_dry', 5, 100000, 'received', '2026-04-18', '2026-04-20', null],
  ];

  test('old orders keep every value, are not express, and restarting is safe', async () => {
    const temp = createTempDir();
    try {
      const dbPath = join(temp.dir, 'legacy.db');
      const legacyDb = new DatabaseSync(dbPath);
      legacyDb.exec(`CREATE TABLE orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer TEXT, phone TEXT, service TEXT, weight REAL, total INTEGER,
        status TEXT, received_date TEXT, pickup_date TEXT, delivered_date TEXT
      )`);
      const insert = legacyDb.prepare('INSERT INTO orders VALUES (?,?,?,?,?,?,?,?,?,?)');
      for (const row of legacyRows) insert.run(...row);
      legacyDb.close();

      for (let start = 1; start <= 2; start++) {
        const server = await startServer(dbPath);
        const {data} = await server.get('/api/orders');
        await server.stop();
        assert.deepEqual(data.map((o) => o.express), [false, false]);
        assert.deepEqual(data.reverse().map((o) => [o.id, o.customer, o.phone, o.service, o.weight, o.total,
          o.status, o.receivedDate, o.pickupDate, o.deliveredDate]), legacyRows);
      }
    } finally {
      temp.remove();
    }
  });
});
