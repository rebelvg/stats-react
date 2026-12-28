import React, { Component } from 'react';
import { Metric } from '../../Shared/Components/Metrics';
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
    const { ips = [], options = {}, info = {}, total, pages } = this.props.data;
    const { totalCountries, totalCities, totalISPs } = info;
    const { search } = this.props.location;
    const { error, isLoading } = this.props;

    return (
      <div className="stats-page">
        <h1 className="page-title">IP addresses</h1>
        {error && <Alert color="danger">{error}</Alert>}
        <div className="stats-totals">
          <Metric icon="network" label="IP addresses" value={total} />
          <Metric icon="pin" label="Countries" value={totalCountries} />
          <Metric icon="city" label="Cities" value={totalCities} />
          <Metric icon="server" label="ISPs" value={totalISPs} />
        </div>
        <PagedTable
          total={total}
          data={ips}
          columns={ipsTable(options)}
          cardFields={['ip', 'api.country', 'api.city']}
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

export default IPsPage;
