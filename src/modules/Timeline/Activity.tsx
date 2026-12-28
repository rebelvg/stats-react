import React from 'react';
import { Link } from 'react-router-dom';
import moment from 'moment';
import _ from 'lodash';
import { activity, Snapshot, TimelineEvent } from './timeline';
import { Icon } from '../Shared/Components/Metrics';

type Props = { events: TimelineEvent[]; current: Snapshot; highlight: number };

const colors = ['#538cf3', '#24b6a1', '#a386ef', '#eaa43f', '#dd7297'];

type ProbeProps = Pick<
  ReturnType<typeof activity>,
  'start' | 'end' | 'points'
> & { highlight: number };

class Probe extends React.PureComponent<ProbeProps, { hover: number }> {
  state = { hover: null };

  render() {
    const { start, end, points, highlight } = this.props;
    const hover =
      this.state.hover ??
      (highlight === null ? null : (100 * (highlight - start)) / (end - start));
    const timeAtCursor =
      this.state.hover === null
        ? highlight
        : start + ((end - start) * hover) / 100;
    const atCursor = _.findLast(points, (point) => point.time <= timeAtCursor);
    return (
      <div
        className="activity-overlay"
        onMouseMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          this.setState({
            hover: Math.max(
              0,
              Math.min(100, (100 * (event.clientX - rect.left)) / rect.width),
            ),
          });
        }}
        onMouseLeave={() => this.setState({ hover: null })}
      >
        {hover !== null && atCursor && (
          <div className="activity-probe" style={{ left: hover + '%' }}>
            <span style={hover > 50 ? { right: 6 } : { left: 6 }}>
              {moment(timeAtCursor).format('D MMM, HH:mm:ss')}
              <br />
              <b>
                {atCursor.count} {atCursor.count === 1 ? 'viewer' : 'viewers'}
              </b>
            </span>
          </div>
        )}
      </div>
    );
  }
}

export default class Activity extends React.PureComponent<Props> {
  render() {
    const { current, events } = this.props;
    const { start, end, peak, points, sessions } = activity(events, current);
    const x = (ms: number) => (100 * (ms - start)) / (end - start);
    const y = (count: number) => 100 - (96 * count) / Math.max(1, peak);
    const path = points
      .map(({ time, count }, i) =>
        i ? `H${x(time)} V${y(count)}` : `M${x(time)} ${y(count)}`,
      )
      .join(' ');
    const lanes = _.groupBy(
      sessions,
      (s) => s.app + ' · ' + s.protocol.toUpperCase(),
    );
    const liveIds = new Set(current.streams.map((s) => s.id));
    const dateFormat = end - start < 60000 ? 'HH:mm:ss' : 'D MMM, HH:mm';

    return (
      <aside className="activity graph-panel">
        <h2>
          <Icon name="viewers" /> Viewer activity
        </h2>
        <dl className="activity-numbers">
          <div>
            <dt>At {moment(current.asOf).format('HH:mm:ss')}</dt>
            <dd>{current.viewers}</dd>
          </div>
          <div>
            <dt>Peak in view</dt>
            <dd>{peak}</dd>
          </div>
          <div>
            <dt>Connections</dt>
            <dd>{events.filter((e) => e.type === 'viewerJoined').length}</dd>
          </div>
        </dl>
        <div className="activity-plot">
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            role="img"
            aria-label={`Concurrent viewers, peak ${peak}`}
          >
            <defs>
              <linearGradient id="activity-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#508eff" stopOpacity=".4" />
                <stop offset="100%" stopColor="#508eff" stopOpacity=".04" />
              </linearGradient>
            </defs>
            {[4, 28, 52, 76, 100].map((level) => (
              <path
                key={level}
                d={`M0 ${level} H100`}
                stroke="var(--line)"
                strokeDasharray="3 4"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <path d={path + ' V100 H0 Z'} fill="url(#activity-fill)" />
            <path
              d={path}
              fill="none"
              stroke="#538cf3"
              strokeWidth="2.5"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <Probe
            start={start}
            end={end}
            points={points}
            highlight={this.props.highlight}
          />
        </div>
        <div className="activity-axis">
          <span>{moment(start).format(dateFormat)}</span>
          <span>{moment(end).format(dateFormat)}</span>
        </div>
        <h2>
          <Icon name="streams" /> App sessions
        </h2>
        {Object.keys(lanes).length === 0 && (
          <p>No app sessions in this range.</p>
        )}
        {Object.keys(lanes).map((app, index) => (
          <div key={app} className="app-lane">
            <div>
              <strong>{app}</strong>
              {lanes[app].some((session) => liveIds.has(session.id)) && (
                <span className="live-badge">Live</span>
              )}
            </div>
            <div className="session-track">
              {lanes[app].map((session) => {
                const left = Math.max(0, x(Date.parse(session.startedAt)));
                const title =
                  app +
                  ' · ' +
                  moment(session.startedAt).format('D MMM, HH:mm:ss') +
                  ' – ' +
                  (liveIds.has(session.id)
                    ? 'Live'
                    : moment(session.end).format('D MMM, HH:mm:ss'));
                return (
                  <Link
                    key={session.id}
                    to={'/streams/' + session.id}
                    title={title}
                    aria-label={title}
                    style={{
                      background: colors[index % colors.length],
                      left: left + '%',
                      width: Math.max(0, x(session.end) - left) + '%',
                    }}
                  />
                );
              })}
            </div>
          </div>
        ))}
        <p className="activity-note">
          Charts cover the loaded history. End times show when each connection
          was last seen.
        </p>
      </aside>
    );
  }
}
