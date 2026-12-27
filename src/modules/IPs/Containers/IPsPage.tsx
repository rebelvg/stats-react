import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Alert } from 'reactstrap';

import PagedTable from '../../Shared/Tables/PagedTable';
import ipsTable from '../../Shared/Tables/IPsTable';
import { getAction, getError, getData, getLoading } from '../../../redux/ips';

@connect(
  (state) => ({
    error: getError(state),
    data: getData(state),
    isLoading: getLoading(state),
  }),
  { getAction },
)
class IPsPage extends Component<any, any> {
  render() {
    const {
      ips = [],
      options = {},
      info = {},
      total,
      limit,
      page,
      pages,
    } = this.props.data;
    const { totalCountries, totalCities, totalISPs } = info;
    const { search } = this.props.location;
    const { error, isLoading } = this.props;

    return (
      <div className="stats-page">
        {error && <Alert color="danger">{error}</Alert>}
        <PagedTable
          data={ips}
          columns={ipsTable(options)}
          cardFields={['ip', 'api.country', 'api.city']}
          pages={pages}
          getData={this.props.getAction}
          history={this.props.history}
          search={search}
          loading={isLoading}
        />

        <div className="stats-totals">
          <div className="mobile-total">
            <span>IPs:</span> {total ?? 0}
          </div>
          <div>
            <span>Total Countries:</span> {totalCountries}
          </div>
          <div>
            <span>Total Cities:</span> {totalCities}
          </div>
          <div>
            <span>Total ISPs:</span> {totalISPs}
          </div>
        </div>
        <div className="stats-counts">
          <div>Showing: {ips.length}</div>
          <div>Total: {total}</div>
          <div>Limit: {limit}</div>
          <div>Page: {page}</div>
          <div>Pages: {pages}</div>
        </div>
      </div>
    );
  }
}

export default IPsPage;
