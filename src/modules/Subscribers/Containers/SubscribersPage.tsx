import React, { Component } from 'react';
import { Metric, duration } from '../../Shared/Components/Metrics';
import { connect } from 'react-redux';
import humanize from 'humanize-plus';
import { Alert } from 'reactstrap';

import PagedTable from '../../Shared/Tables/PagedTable';
import subscribersTable from '../../Shared/Tables/SubscribersTable';
import {
  getAction,
  getError,
  getData,
  getLoading,
} from '../../../redux/subscribers';

@connect(
  (state) => ({
    error: getError(state),
    data: getData(state),
    isLoading: getLoading(state),
  }),
  { getAction },
)
class SubscribersPage extends Component<any, any> {
  render() {
    const {
      subscribers = [],
      options = {},
      info = {},
      total,
      pages,
    } = this.props.data;
    const { totalBytes = 0, totalDuration = 0, totalIPs = 0 } = info;
    const { search } = this.props.location;
    const { error, isLoading } = this.props;

    return (
      <div className="stats-page">
        <h1 className="page-title">Subscribers</h1>
        {error && <Alert color="danger">{error}</Alert>}
        <div className="stats-totals">
          <Metric icon="viewers" label="Subscribers" value={total} />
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
          <Metric icon="network" label="Unique IPs" value={totalIPs} />
        </div>
        <PagedTable
          total={total}
          data={subscribers}
          columns={subscribersTable(options)}
          cardFields={['channel', 'duration', 'bitrate', 'protocol']}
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

export default SubscribersPage;
