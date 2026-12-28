const assert = require('node:assert/strict');
const test = require('node:test');
require('ts-node').register({ compilerOptions: { module: 'CommonJS' } });
const {
  activity,
  timelineLink,
} = require('../src/modules/Timeline/timeline.ts');

const at = (seconds) => new Date(seconds * 1000).toISOString();
const snapshot = {
  asOf: at(50),
  viewers: 2,
  streams: [{ id: 'a', app: 'live', protocol: 'rtmp', startedAt: at(5) }],
};

test('reconstructs concurrent viewers across pages and simultaneous events', () => {
  const events = [
    { type: 'viewerLeft', time: at(40) },
    { type: 'viewerLeft', time: at(30) },
    { type: 'viewerJoined', time: at(30) },
    { type: 'viewerJoined', time: at(20) },
    { type: 'appStarted', time: at(5) },
  ];
  const first = activity(events.slice(0, 2), snapshot);
  const full = activity(events, snapshot);
  assert.equal(full.peak, 3);
  assert.deepEqual(
    full.points.map((p) => p.count),
    [2, 3, 3, 2, 2],
  );
  assert.deepEqual(first.points, full.points.slice(2));
  assert.equal(full.sessions[0].end, Date.parse(snapshot.asOf));
});

test('ends the axis at the last activity on an offline channel', () => {
  const stopped = {
    type: 'appStopped',
    id: 's',
    app: 'live',
    protocol: 'flv',
    time: at(40),
    startedAt: at(1),
  };
  const chart = activity(
    [
      stopped,
      { type: 'viewerLeft', time: at(30) },
      { type: 'viewerJoined', time: at(10) },
    ],
    { asOf: at(9000), viewers: 0, streams: [] },
  );
  assert.equal(chart.end, 40000);
  assert.equal(chart.peak, 1);
  assert.deepEqual(chart.sessions, [
    { id: 's', app: 'live', protocol: 'flv', startedAt: at(1), end: 40000 },
  ]);
});

test('channel links round-trip reserved characters', () => {
  const name = 'music & news/hd+';
  assert.equal(
    new URL(timelineLink(name), 'https://stats.test').searchParams.get(
      'channel',
    ),
    name,
  );
});
