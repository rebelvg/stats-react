import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import axios, { CancelTokenSource } from 'axios';
import moment from 'moment';
import { config } from '../../config';
import { Icon, duration } from '../Shared/Components/Metrics';
import Activity from './Activity';
import { timelineLink, TimelineEvent, TimelinePage } from './timeline';

const labels = {
  appStarted: 'App started',
  appStopped: 'App stopped',
  viewerJoined: 'Viewer connected',
  viewerLeft: 'Viewer disconnected',
};
const filters = ['All', 'Apps', 'Viewers'] as const;
type Filter = typeof filters[number];

type Highlight = (time: number | null) => void;

class EventRow extends React.PureComponent<{
  event: TimelineEvent;
  highlight: Highlight;
}> {
  render() {
    const { event, highlight } = this.props;
    const showTime = () => highlight(Date.parse(event.time));
    const clearTime = () => highlight(null);
    const app = event.type.startsWith('app');
    const elapsed =
      event.startedAt &&
      (Date.parse(event.time) - Date.parse(event.startedAt)) / 1000;
    return (
      <li
        className={'timeline-event ' + event.type}
        onMouseEnter={showTime}
        onMouseLeave={clearTime}
        onFocus={showTime}
        onBlur={clearTime}
      >
        <time dateTime={event.time}>
          {moment(event.time).format('HH:mm:ss')}
        </time>
        <span className="event-marker">
          <Icon name={app ? 'streams' : 'viewers'} />
        </span>
        <Link to={(app ? '/streams/' : '/subscribers/') + event.id}>
          <span className="event-info">
            <strong>{labels[event.type]}</strong>
            <span className="event-meta">
              <span>
                <b>{event.app}</b> · {event.protocol.toUpperCase()}
                {!app && ' · #' + event.id.slice(-6)}
              </span>
              {!app && event.location !== undefined && (
                <span className="event-location">
                  <Icon name="pin" />
                  {[event.location?.city, event.location?.country]
                    .filter(Boolean)
                    .join(', ') || 'Unknown'}
                </span>
              )}
            </span>
          </span>
          {event.startedAt && (
            <span className="event-duration">
              {duration(Math.max(0, elapsed))}
            </span>
          )}
          <span aria-hidden="true">›</span>
        </Link>
      </li>
    );
  }
}

class Events extends React.PureComponent<{
  events: TimelineEvent[];
  filter: Filter;
  highlight: Highlight;
}> {
  render() {
    const { events, filter, highlight } = this.props;
    const rows = [];
    let previousDate = '';
    for (const event of events) {
      if (
        filter !== 'All' &&
        event.type.startsWith('app') !== (filter === 'Apps')
      )
        continue;
      const date = moment(event.time).format('ddd, D MMM YYYY');
      if (date !== previousDate) {
        rows.push(
          <li className="timeline-day" key={date}>
            {date}
          </li>,
        );
        previousDate = date;
      }
      rows.push(
        <EventRow
          key={event.type + event.id}
          event={event}
          highlight={highlight}
        />,
      );
    }
    return rows.length ? (
      <ol>{rows}</ol>
    ) : (
      <p className="timeline-status">
        No matching events in the loaded history.
      </p>
    );
  }
}

type State = {
  highlight: number;
  data: TimelinePage;
  loading: boolean;
  error: string;
  filter: Filter;
};

class ChannelTimeline extends Component<
  { channel: string; history: any },
  State
> {
  state: State = {
    highlight: null,
    data: null,
    loading: false,
    error: '',
    filter: 'All',
  };
  private request: CancelTokenSource;
  private observer: IntersectionObserver;

  highlight = (time: number) => this.setState({ highlight: time });

  componentDidMount() {
    this.load();
  }

  componentWillUnmount() {
    this.observer?.disconnect();
    this.request?.cancel();
  }

  watch = (element: HTMLButtonElement) => {
    this.observer?.disconnect();
    if (!element || !window.IntersectionObserver) return;
    this.observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) this.load(true);
      },
      { rootMargin: '400px' },
    );
    this.observer.observe(element);
  };

  load = async (older = false) => {
    const { data } = this.state;
    if (this.request || (older && !data?.nextCursor)) return;
    this.request = axios.CancelToken.source();
    this.setState({ loading: true, error: '' });
    try {
      const response = await axios.get<TimelinePage>(
        config.STATS_HOST + '/timeline',
        {
          headers: { 'jwt-token': window.localStorage.getItem('token') || '' },
          params: {
            channel: data?.channel || this.props.channel,
            cursor: older ? data.nextCursor : undefined,
          },
          cancelToken: this.request.token,
        },
      );
      const page = response.data;
      this.request = null;
      this.setState({
        loading: false,
        highlight: null,
        data: older
          ? {
              ...data,
              nextCursor: page.nextCursor,
              events: data.events.concat(page.events),
            }
          : page,
      });
    } catch (error) {
      if (axios.isCancel(error)) return;
      this.request = null;
      const hidden = error.response?.status === 404;
      this.setState({
        loading: false,
        data: hidden ? null : data,
        error: hidden ? 'Channel unavailable.' : 'Could not load timeline.',
      });
    }
  };

  render() {
    const { data, filter, loading, error } = this.state;
    const { channel, channels = [], events = [], current, nextCursor } =
      data || ({} as TimelinePage);
    const status = (
      <div className="timeline-status" role="status">
        {error ? (
          <span>
            {error}{' '}
            <button className="btn" onClick={() => this.load(!!nextCursor)}>
              Retry
            </button>
            {!data && <Link to="/timeline">Browse channels</Link>}
          </span>
        ) : loading ? (
          'Loading activity…'
        ) : nextCursor ? (
          <button
            className="btn"
            ref={filter === 'All' ? this.watch : null}
            onClick={() => this.load(true)}
          >
            Load older activity
          </button>
        ) : events.length ? (
          'Beginning of channel history'
        ) : channel ? (
          'No activity recorded for this channel.'
        ) : (
          'No channels available.'
        )}
      </div>
    );
    return (
      <div className="timeline-page">
        <div className="section-heading">
          <h1 className="page-title">Channel timeline</h1>
          {channel && (
            <label>
              Channel
              <select
                className="form-control"
                value={channel}
                onChange={(event) =>
                  this.props.history.push(
                    timelineLink(event.currentTarget.value),
                  )
                }
              >
                {channels.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button
            className="btn timeline-refresh"
            disabled={loading}
            onClick={() => this.load()}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M21 11a9 9 0 1 0-2 7M21 4v7h-7" />
            </svg>{' '}
            Refresh
          </button>
        </div>
        {events.length ? (
          <div className="timeline-grid">
            <Activity
              current={current}
              events={events}
              highlight={this.state.highlight}
            />
            <section className="timeline-feed">
              <header>
                <h2>
                  Activity <span>{events.length}</span>
                </h2>
                <div role="group" aria-label="Filter loaded events">
                  {filters.map((name) => (
                    <button
                      key={name}
                      className="btn"
                      aria-pressed={name === filter}
                      onClick={() =>
                        this.setState({ filter: name, highlight: null })
                      }
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </header>
              <Events
                events={events}
                filter={filter}
                highlight={this.highlight}
              />
              {status}
            </section>
          </div>
        ) : (
          status
        )}
      </div>
    );
  }
}

export default function Timeline({ location, history }) {
  const channel = new URLSearchParams(location.search).get('channel');
  return <ChannelTimeline key={channel} channel={channel} history={history} />;
}
