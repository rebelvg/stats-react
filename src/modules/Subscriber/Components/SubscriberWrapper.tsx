import React, { Component } from 'react';
import ResponsiveTable from '../../Shared/Tables/ResponsiveTable';
import _ from 'lodash';

import streamsTable from '../../Shared/Tables/StreamsTable';
import subscribersTable from '../../Shared/Tables/SubscribersTable';
import defaultFilterMethod from '../../Shared/Methods/TableFilter';

class StreamWrapper extends Component<any, any> {
  render() {
    const { subscriber = null, streams = [] } = this.props;

    let subscribers = [];

    if (subscriber) subscribers.push(subscriber);

    return (
      <div>
        Subscriber
        <ResponsiveTable
          cardFields={['channel', 'duration', 'bitrate', 'protocol']}
          columns={subscribersTable()}
          data={subscribers}
          showPagination={false}
          minRows={0}
          sortable={false}
        />
        Streams: {streams.length}
        <ResponsiveTable
          cardFields={['channel', 'duration', 'bitrate', 'peakViewersCount']}
          columns={streamsTable({
            apps: _.chain(streams).map('app').uniq().value(),
            channels: _.chain(streams).map('channel').uniq().value(),
            countries: _.chain(streams)
              .map('countryCode')
              .compact()
              .uniq()
              .value(),
          })}
          data={streams}
          minRows={0}
          defaultFilterMethod={defaultFilterMethod}
          filterable
        />
      </div>
    );
  }
}

export default StreamWrapper;
