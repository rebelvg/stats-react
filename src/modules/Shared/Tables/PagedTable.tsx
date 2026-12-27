import React, { Component } from 'react';
import _ from 'lodash';
import qs from 'qs';

import ResponsiveTable from './ResponsiveTable';

interface Props {
  data: any[];
  columns: any[];
  cardFields: string[];
  pages: number;
  loading: boolean;
  getData: (size: number, page: number, filters: any[], sorts: any[]) => void;
  history: any;
  search: string;
}

export default class PagedTable extends Component<Props, any> {
  state = this.readSearch(this.props.search);

  readSearch(search: string) {
    const params = qs.parse(search, { ignoreQueryPrefix: true });
    const page = Number(params.page);
    const pageSize = Number(params.pageSize);
    return {
      page: Number.isInteger(page) && page > 0 ? page - 1 : 0,
      pageSize: Number.isInteger(pageSize) && pageSize > 0 ? pageSize : 20,
      filtered: _.map(params.filter, (value, id) => ({ id, value })),
      sorted: _.map(params.sort, (sort: string) => ({
        id: _.replace(sort, /^-/, ''),
        desc: _.startsWith(sort, '-'),
      })),
    };
  }

  componentDidUpdate(previous: Props) {
    if (
      previous.search !== this.props.search &&
      this.props.history.action === 'POP'
    ) {
      this.filter.cancel();
      this.setState(this.readSearch(this.props.search), this.refresh);
    }
  }

  componentDidMount() {
    this.refresh();
  }

  componentWillUnmount() {
    this.filter.cancel();
  }

  refresh = () => {
    const { pageSize, page, filtered, sorted } = this.state;
    this.props.getData(pageSize, page, filtered, sorted);
  };

  update = (changes) => {
    this.setState(changes, () => {
      const { pageSize, page, filtered, sorted } = this.state;
      const search = qs.stringify(
        {
          page: page > 0 ? page + 1 : undefined,
          pageSize: pageSize !== 20 ? pageSize : undefined,
          filter: _.fromPairs(filtered.map(({ id, value }) => [id, value])),
          sort: sorted.map(({ id, desc }) => (desc ? '-' + id : id)),
        },
        { arrayFormat: 'brackets' },
      );
      this.props.history.push({ search });
      this.refresh();
    });
  };

  filter = _.debounce((filtered) => this.update({ filtered, page: 0 }), 500);

  render() {
    const { data, columns, cardFields, pages, loading } = this.props;
    const { page, pageSize, filtered, sorted } = this.state;
    return (
      <div className="paged-table">
        <button onClick={this.refresh}>Refresh</button>
        <ResponsiveTable
          cardFields={cardFields}
          onRefresh={this.refresh}
          columns={columns}
          data={data}
          pages={pages}
          page={page}
          loading={loading}
          pageSize={pageSize}
          minRows={0}
          defaultFiltered={filtered}
          defaultSorted={sorted}
          className="-striped -highlight"
          showPaginationTop
          onPageChange={(page) => this.update({ page })}
          onPageSizeChange={(pageSize, page) => this.update({ pageSize, page })}
          onFilteredChange={this.filter}
          onSortedChange={(sorted) => this.update({ sorted, page: 0 })}
          filterable
          manual
        />
        <button onClick={this.refresh}>Refresh</button>
      </div>
    );
  }
}
