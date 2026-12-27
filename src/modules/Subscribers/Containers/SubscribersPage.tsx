import React, { Component } from 'react';
import { connect } from 'react-redux';
import humanize from 'humanize-plus';
import humanizeDuration from 'humanize-duration';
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
      limit,
      page,
      pages,
    } = this.props.data;
    const { totalBytes = 0, totalDuration = 0, totalIPs = 0 } = info;
    const { search } = this.props.location;
    const { error, isLoading } = this.props;

    return (
      <div className="stats-page">
        {error && <Alert color="danger">{error}</Alert>}
        <PagedTable
          data={subscribers}
          columns={subscribersTable(options)}
          cardFields={['channel', 'duration', 'bitrate', 'protocol']}
          pages={pages}
          getData={this.props.getAction}
          history={this.props.history}
          search={search}
          loading={isLoading}
        />

        <div className="stats-totals">
          <div className="mobile-total">
            <span>Subscribers:</span> {total ?? 0}
          </div>
          <div>
            <span>Total Traffic:</span> {humanize.fileSize(totalBytes)}
          </div>
          <div>
            <span>Total Duration:</span>{' '}
            {humanizeDuration(totalDuration * 1000, {
              round: true,
              largest: 3,
            })}
          </div>
          <div>
            <span>Unique IPs:</span> {totalIPs}
          </div>
        </div>
        <div className="stats-counts">
          <div>Showing: {subscribers.length}</div>
          <div>Total: {total}</div>
          <div>Limit: {limit}</div>
          <div>Page: {page}</div>
          <div>Pages: {pages}</div>
        </div>
      </div>
    );
  }
}

export default SubscribersPage;
