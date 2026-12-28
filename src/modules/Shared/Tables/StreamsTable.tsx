import React, { Component } from 'react';
import moment from 'moment';
import { Link } from 'react-router-dom';
import { timelineLink } from '../../Timeline/timeline';
import humanize from 'humanize-plus';
import _ from 'lodash';
import { duration } from '../Components/Metrics';

const tableConfigTemplate = [
  {
    Header: 'Date',
    accessor: 'connectCreated',
    minWidth: 143,
    Cell: (props) => {
      return (
        <Link to={'/streams/' + props.original._id}>
          {moment(props.value).format('D MMM YY, HH:mm')}
        </Link>
      );
    },
  },
  {
    Header: 'App',
    accessor: 'app',
    minWidth: 60,
  },
  {
    Header: 'Channel',
    accessor: 'channel',
    Cell: ({ value }) => <Link to={timelineLink(value)}>{value}</Link>,
    minWidth: 106,
  },
  {
    Header: 'Last update',
    accessor: 'connectUpdated',
    minWidth: 143,
    Cell: (props) => {
      return props.original.isLive ? (
        <span className="live-badge">Live</span>
      ) : (
        moment(props.value).format('D MMM YY, HH:mm')
      );
    },
  },
  {
    Header: 'Bitrate',
    accessor: 'bitrate',
    minWidth: 100,
    Cell: (props) => {
      return `${props.value} kbps`;
    },
  },
  {
    Header: 'Traffic',
    accessor: 'bytes',
    minWidth: 90,
    Cell: (props) => {
      return humanize.fileSize(props.value);
    },
  },
  {
    Header: 'Duration',
    accessor: 'duration',
    minWidth: 82,
    Cell: (props) => {
      return duration(props.value);
    },
  },
  {
    Header: 'User',
    accessor: 'ip',
    Cell: (props) => {
      let ip = props.value;

      if (ip && props.original.countryCode && props.original.city) {
        return `${ip} (${props.original.countryCode}/${props.original.city})`;
      }

      if (ip && props.original.userName) {
        return `${ip} (${props.original.userName})`;
      }

      if (props.original.userName) {
        return `${props.original.userName}`;
      }

      return 'N/A';
    },
    show: true,
    minWidth: 90,
  },
  {
    Header: 'Connections',
    accessor: 'totalConnectionsCount',
    minWidth: 112,
  },
  {
    Header: 'Peak viewers',
    accessor: 'peakViewersCount',
    minWidth: 116,
  },
  {
    Header: 'Protocol',
    accessor: 'protocol',
    minWidth: 82,
  },
];

function tableConfigOptions(options: any = {}, removeColumns: string[] = []) {
  let tableConfig: any = _.cloneDeep(tableConfigTemplate);

  for (const removeColumn of removeColumns) {
    _.remove(tableConfig, { accessor: removeColumn });
  }

  let appsTableColumn = _.find(tableConfig, ['accessor', 'app']);

  if (appsTableColumn) {
    appsTableColumn.Filter = ({ filter, onChange }) => (
      <div>
        <input
          list="apps"
          name="apps"
          onChange={(event) => onChange(event.target.value)}
          style={{ width: '100%' }}
          value={filter ? filter.value : ''}
        />
        <datalist id="apps">
          {options.apps?.length > 0 ? <option key={0} value="" /> : ''}
          {_.map(options.apps, (app, id) => {
            return (
              <option key={id + 1} value={app}>
                {app}
              </option>
            );
          })}
        </datalist>
      </div>
    );
  }

  let channelsTableColumn = _.find(tableConfig, ['accessor', 'channel']);

  if (channelsTableColumn) {
    channelsTableColumn.Filter = ({ filter, onChange }) => (
      <div>
        <input
          list="channels"
          name="channels"
          onChange={(event) => onChange(event.target.value)}
          style={{ width: '100%' }}
          value={filter ? filter.value : ''}
        />
        <datalist id="channels">
          {options.channels?.length > 0 ? <option key={0} value="" /> : ''}
          {_.map(options.channels, (channel, id) => {
            return (
              <option key={id + 1} value={channel}>
                {channel}
              </option>
            );
          })}
        </datalist>
      </div>
    );
  }

  let countriesTableConfig = _.find(tableConfig, ['accessor', 'ip']);

  if (countriesTableConfig) {
    countriesTableConfig.Filter = ({ filter, onChange }) => (
      <div>
        <input
          list="countries"
          name="countries"
          onChange={(event) => onChange(event.target.value)}
          style={{ width: '100%' }}
          value={filter ? filter.value : ''}
        />
        <datalist id="countries">
          {options.countries?.length > 0 ? <option key={0} value="" /> : ''}
          {_.map(options.countries, (country, id) => {
            return (
              <option key={id + 1} value={country}>
                {country}
              </option>
            );
          })}
        </datalist>
      </div>
    );
  }

  let protocolsTableColumn = _.find(tableConfig, ['accessor', 'protocol']);

  if (protocolsTableColumn) {
    protocolsTableColumn.Filter = ({ filter, onChange }) => (
      <div>
        <input
          list="protocols"
          name="protocols"
          onChange={(event) => onChange(event.target.value)}
          style={{ width: '100%' }}
          value={filter ? filter.value : ''}
        />
        <datalist id="protocols">
          {options.protocols?.length > 0 ? <option key={0} value="" /> : ''}
          {_.map(options.protocols, (protocol, id) => {
            return (
              <option key={id + 1} value={protocol}>
                {protocol}
              </option>
            );
          })}
        </datalist>
      </div>
    );
  }

  return tableConfig;
}

export default tableConfigOptions;
