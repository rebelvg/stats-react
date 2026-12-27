import React, { Component } from 'react';
import axios from 'axios';
import ResponsiveTable from '../Shared/Tables/ResponsiveTable';
import { Button } from 'reactstrap';
import moment from 'moment';

import { config } from '../../config';

import AdminHeader from '../Shared/Components/AdminHeader/AdminHeader';

interface IChannel {
  _id: string;
  name: string;
  type: string;
  createdAt: Date;
  updatedAt: Date;
}

interface IChannelsResponse {
  channels: IChannel[];
}

function generateColumns(updateDataFnc: () => Promise<void>) {
  const tableConfigTemplate = [
    {
      Header: 'Channel Created',
      accessor: 'channelCreatedAt',
      Cell: (props) => {
        return moment(props.value).format('ddd D/MMM/YY HH:mm');
      },
    },
    {
      Header: 'Name',
      accessor: 'name',
    },
    {
      Header: 'Type',
      accessor: 'type',
      Cell: (props) => {
        return (
          <Button
            outline
            color="primary"
            onClick={async () => {
              await axios.put(
                `${config.STATS_HOST}/admin/channels/${props.original._id}`,
                {
                  type: props.value === 'PRIVATE' ? 'PUBLIC' : 'PRIVATE',
                },
                {
                  headers: {
                    'jwt-token': window.localStorage.getItem('token') ?? '',
                  },
                },
              );

              await updateDataFnc();
            }}
            block
          >
            {props.value}
          </Button>
        );
      },
    },
  ];

  return tableConfigTemplate;
}

class AdminChannelsPage extends Component<any, { channels: IChannel[] }> {
  constructor(props) {
    super(props);

    this.state = {
      channels: [],
    };
  }

  async componentDidMount() {
    await this.updateData();
  }

  updateData = async () => {
    const {
      data: { channels },
    } = await axios.get<IChannelsResponse>(
      `${config.STATS_HOST}/admin/channels`,
      {
        headers: {
          'jwt-token': window.localStorage.getItem('token') ?? '',
        },
      },
    );

    this.setState({
      channels,
    });
  };

  render() {
    const { channels } = this.state;

    return (
      <div>
        <AdminHeader />

        <button
          onClick={() => {
            this.updateData();
          }}
        >
          Refresh
        </button>

        <ResponsiveTable
          cardFields={['name', 'type']}
          columns={generateColumns(this.updateData)}
          data={channels}
          showPagination={true}
          showPageSizeOptions={false}
          minRows={0}
          className="-striped -highlight"
          defaultPageSize={100}
          showPaginationTop
        />

        <button
          onClick={() => {
            this.updateData();
          }}
        >
          Refresh
        </button>
      </div>
    );
  }
}

export default AdminChannelsPage;
