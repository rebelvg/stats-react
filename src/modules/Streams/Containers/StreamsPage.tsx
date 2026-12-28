import React, { Component } from 'react';
import { Metric, duration } from '../../Shared/Components/Metrics';
import { connect } from 'react-redux';
import humanize from 'humanize-plus';
import { Alert } from 'reactstrap';

import PagedTable from '../../Shared/Tables/PagedTable';
import streamsTable from '../../Shared/Tables/StreamsTable';
import {
  getAction,
  getError,
  getData,
  getLoading,
} from '../../../redux/streams';

@connect(
  (state) => ({
    error: getError(state),
    data: getData(state),
    isLoading: getLoading(state),
  }),
  { getAction },
)
class StreamsPage extends Component<any, any> {
  render() {
    const {
      streams = [],
      options = {},
      info = {},
      total,
      pages,
    } = this.props.data;
    const {
      totalBytes = 0,
      totalDuration = 0,
      totalConnections = 0,
      totalPeakViewers = 0,
      totalIPs = 0,
    } = info;
    const { search } = this.props.location;
    const { error, isLoading } = this.props;

    return (
      <div className="stats-page">
        <h1 className="page-title">Streams</h1>
        {error && <Alert color="danger">{error}</Alert>}
        <div className="stats-totals">
          <Metric icon="streams" label="Streams" value={total} />
          <Metric
            icon="traffic"
            label="Total traffic"
            value={humanize.fileSize(totalBytes)}
          />
          <Metric
            icon="duration"
            label="Total duration"
            value={duration(totalDuration, 3)}
          />
          <Metric
            icon="connections"
            label="Connections"
            value={totalConnections}
          />
          <Metric
            icon="viewers"
            label="Peak viewers"
            value={totalPeakViewers}
          />
          <Metric icon="network" label="Unique IPs" value={totalIPs} />
        </div>
        <PagedTable
          total={total}
          data={streams}
          columns={streamsTable(options)}
          cardFields={['channel', 'duration', 'bitrate', 'peakViewersCount']}
          pages={pages}
          getData={this.props.getAction}
          history={this.props.history}
          search={search}
          loading={isLoading}
        />
      </div>
    );
  }
}

export default StreamsPage;
