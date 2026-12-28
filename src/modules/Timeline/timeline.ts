export type TimelineEvent = {
  id: string;
  type: 'appStarted' | 'appStopped' | 'viewerJoined' | 'viewerLeft';
  time: string;
  startedAt?: string;
  location?: { city: string | null; country: string | null } | null;
  app: string;
  protocol: string;
};

export type Snapshot = {
  viewers: number;
  asOf: string;
  streams: { id: string; app: string; protocol: string; startedAt: string }[];
};

export type TimelinePage = {
  channel: string | null;
  channels?: string[];
  events: TimelineEvent[];
  current?: Snapshot;
  nextCursor: string | null;
};

export function timelineLink(channel: string) {
  return '/timeline?channel=' + encodeURIComponent(channel);
}

// Work backwards from the snapshot. Connections that started before the
// oldest loaded event still contribute to the chart.
export function activity(events: TimelineEvent[], current: Snapshot) {
  const start = Date.parse(events[events.length - 1].time);
  const latest = Date.parse(events[0].time);
  const active = current.viewers || current.streams.length;
  const end = Math.max(
    start + 1000,
    latest,
    active ? Date.parse(current.asOf) : 0,
  );
  let count = current.viewers;
  const points = [{ time: end, count }];
  const sessions = current.streams.map((s) => ({ ...s, end }));
  for (const event of events) {
    const time = Date.parse(event.time);
    if (event.type === 'appStopped') {
      sessions.push({
        id: event.id,
        app: event.app,
        protocol: event.protocol,
        startedAt: event.startedAt,
        end: time,
      });
    }
    if (event.type === 'viewerLeft' || event.type === 'viewerJoined') {
      if (time !== points[points.length - 1].time) points.push({ time, count });
      count += event.type === 'viewerLeft' ? 1 : -1;
    }
  }
  if (points[points.length - 1].time !== start)
    points.push({ time: start, count });
  const peak = points.reduce((max, point) => Math.max(max, point.count), 0);
  return { start, end, points: points.reverse(), peak, sessions };
}
