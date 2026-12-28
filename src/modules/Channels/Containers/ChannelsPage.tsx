import React, { Component } from 'react';
import { connect } from 'react-redux';
import _ from 'lodash';
import { Alert } from 'reactstrap';
import { Icon, duration } from '../../Shared/Components/Metrics';
import moment from 'moment';
import { Link } from 'react-router-dom';
import { timelineLink } from '../../Timeline/timeline';

import { getAction, getError, getData } from '../../../redux/channels';

function Location({ record }) {
  if (record.location === undefined) return null;
  const { city, country } = record.location || {};
  return (
    <div className="card-location">
      Location: {[city, country].filter(Boolean).join(', ') || 'Unknown'}
    </div>
  );
}

function LiveStream({ stream }) {
  const { subscribers = [] } = stream;
  return (
    <article className="stat-card live-stream">
      <header>
        <span className="signal">
          <Icon name="streams" />
        </span>
        <div>
          <h2>
            <Link to={`/streams/${stream._id}`}>{stream.channel}</Link>
          </h2>
          <span>
            {[stream.userName, stream.protocol?.toUpperCase()]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </div>
        <span className="live-badge">Live</span>
      </header>
      <dl className="live-metrics">
        <div>
          <dt>Viewers</dt>
          <dd>{subscribers.length}</dd>
        </div>
        <div>
          <dt>Bitrate</dt>
          <dd>{stream.bitrate} kbps</dd>
        </div>
        <div>
          <dt>Duration</dt>
          <dd>{duration(stream.duration)}</dd>
        </div>
      </dl>
      <div className="live-meta">
        <div>
          <Icon name="server" />
          {stream.server}/{stream.app}
        </div>
        <div>
          <Icon name="duration" />
          Started {moment(stream.connectCreated).format('D MMM YYYY, HH:mm')}
        </div>
        <Location record={stream} />
        <div>
          <Icon name="traffic" />
          <Link to={timelineLink(stream.channel)}>Channel timeline →</Link>
        </div>
      </div>
      <details>
        <summary>Viewers ({subscribers.length})</summary>
        {subscribers.length === 0 && <p>No viewers connected.</p>}
        {subscribers.map((viewer, index) => (
          <div className="viewer" key={viewer._id}>
            <Link to={`/subscribers/${viewer._id}`}>
              #{index + 1} ·{' '}
              {moment(viewer.connectCreated).format('D MMM, HH:mm')}
            </Link>
            <span>{duration(viewer.duration)}</span>
            <span>{viewer.bitrate} kbps</span>
            <Location record={viewer} />
          </div>
        ))}
      </details>
    </article>
  );
}

@connect(
  (state) => ({
    error: getError(state),
    data: getData(state),
  }),
  { getAction },
)
class ChannelsPage extends Component<any, any> {
  timerId;

  componentDidMount() {
    this.props.getAction();

    this.timerId = setInterval(() => {
      this.props.getAction();
    }, 5000);
  }

  componentWillUnmount() {
    clearInterval(this.timerId);
  }

  render() {
    const { channels = [] } = this.props.data;

    const { error } = this.props;

    if (error) return <Alert color="danger">{error}</Alert>;

    const streams = _.flatMap(channels, 'streams');
    return (
      <div>
        <div className="section-heading">
          <h1 className="page-title">Live channels</h1>
          <span className="refresh-note">Updates every 5 seconds</span>
        </div>
        {streams.length ? (
          <div className="live-grid">
            {streams.map((stream) => (
              <LiveStream key={stream._id} stream={stream} />
            ))}
          </div>
        ) : (
          <section className="offline">
            <span className="signal">
              <Icon name="streams" />
            </span>
            <h2>No channels live right now</h2>
            <Link to="/streams">Browse stream history →</Link>
          </section>
        )}
      </div>
    );
  }
}

export default ChannelsPage;
