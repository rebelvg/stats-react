import React, { Component } from 'react';
import ReactTable from 'react-table';

const compactScreen = window.matchMedia('(max-width: 1023px)');

const locationColumn = {
  Header: 'Location',
  accessor: 'location',
  sortable: false,
  filterable: false,
  minWidth: 150,
  className: 'location-cell',
  Cell: ({ value }) =>
    [value?.city, value?.country].filter(Boolean).join(', ') || 'Unknown',
};

function cell(row, column) {
  const { Cell, id } = column;
  const value = row[id];
  return Cell
    ? Cell({ value, original: row._original, index: row._index })
    : value ?? '—';
}

function metric(row, column) {
  return (
    <div key={column.id}>
      <dt>{column.Header}</dt>
      <dd>{cell(row, column)}</dd>
    </div>
  );
}

function RowDetails({ row, columns }) {
  return (
    <dl className="row-details">
      {columns
        .filter((column) => column.show !== false)
        .map((column) => metric(row, { ...column, id: column.accessor }))}
      {row._original.server && (
        <div>
          <dt>Server</dt>
          <dd>{row._original.server}</dd>
        </div>
      )}
    </dl>
  );
}

function Expander({ isExpanded, viewIndex }) {
  return (
    <button
      className="btn expand-row"
      aria-expanded={!!isExpanded}
      aria-label={`Details for row ${viewIndex + 1}`}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        aria-hidden="true"
      >
        <path d="M6 3l5 5-5 5" />
      </svg>
    </button>
  );
}

function Card({ row, columns, fields }) {
  const [title, ...metrics] = fields
    .map((id) => columns.find((column) => column.id === id))
    .filter(Boolean);
  const date = columns.find((column) => column.id === 'connectCreated');
  const location = columns.find((column) => column.id === 'location');
  const extra = columns.filter(
    (column) =>
      column !== date && column !== location && !fields.includes(column.id),
  );

  return (
    <article className="stat-card">
      <header>
        {title && <strong>{cell(row, title)}</strong>}
        {row._original.isLive && <span className="live-badge">Live</span>}
        {date && title !== date && (
          <span className="stat-date">{cell(row, date)}</span>
        )}
        {location && (
          <span className="card-location">Location: {cell(row, location)}</span>
        )}
      </header>
      <dl className="card-metrics">
        {metrics.map((column) => metric(row, column))}
      </dl>
      {extra.length > 0 && (
        <details>
          <summary>Details</summary>
          <dl className="card-metrics card-extra">
            {extra.map((column) => metric(row, column))}
          </dl>
        </details>
      )}
    </article>
  );
}

function Tools({ state, table, onRefresh, compact, filterable, total }) {
  const { allVisibleColumns, filtered, sorted, sortable } = state;
  const sort = sorted[0];
  const sortColumns = allVisibleColumns.filter(
    (column) => column.sortable !== false,
  );
  const selected = sortColumns.find((column) => column.id === sort?.id);

  return (
    <div className="card-tools">
      {!compact && (
        <span className="table-count">
          {state.loading
            ? 'Loading…'
            : total != null && state.pageRows.length
            ? `${state.startRow + 1}–${
                state.startRow + state.pageRows.length
              } of ${total.toLocaleString()}`
            : `${state.pageRows.length} results`}
        </span>
      )}
      {compact && sortable && (
        <div className="card-sort">
          <select
            aria-label="Sort by"
            value={selected?.id || ''}
            onChange={(event) => {
              const id = event.currentTarget.value;
              table.sortColumn(sortColumns.find((column) => column.id === id));
            }}
          >
            <option value="" disabled>
              Sort by
            </option>
            {sortColumns.map((column) => (
              <option key={column.id} value={column.id}>
                {column.Header}
              </option>
            ))}
          </select>
          {selected && (
            <button
              className="btn"
              onClick={() => table.sortColumn(selected)}
              aria-label={sort.desc ? 'Sort ascending' : 'Sort descending'}
            >
              {sort.desc ? '↓' : '↑'}
            </button>
          )}
        </div>
      )}
      {onRefresh && (
        <button
          className="btn card-refresh"
          aria-label="Refresh"
          onClick={onRefresh}
          disabled={state.loading}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 5v6h-6M20 11a8 8 0 1 0-2 6" />
          </svg>
          {!compact && 'Refresh'}
        </button>
      )}
      {filterable && (
        <details className="card-filters">
          <summary>
            Filters{filtered.length > 0 && ` (${filtered.length})`}
          </summary>
          <div className="filter-fields">
            {allVisibleColumns
              .filter((column) => column.filterable !== false)
              .map((column) => {
                const renderFilter = column.Filter || state.FilterComponent;
                return (
                  <label key={column.id}>
                    {column.Header}
                    {renderFilter({
                      column,
                      filter: filtered.find((item) => item.id === column.id),
                      onChange: (value) => table.filterColumn(column, value),
                    })}
                  </label>
                );
              })}
          </div>
        </details>
      )}
    </div>
  );
}

function Pager({ state, table, onPageChange }) {
  const { page, pages, pageSize, pageSizeOptions, showPageSizeOptions } = state;
  return (
    <div className="card-pager">
      <button
        className="btn"
        aria-label="Previous page"
        disabled={!state.canPrevious}
        onClick={() => onPageChange(page - 1)}
      >
        ←
      </button>
      <span>
        {page + 1} / {Math.max(pages, 1)}
      </span>
      <button
        className="btn"
        aria-label="Next page"
        disabled={!state.canNext}
        onClick={() => onPageChange(page + 1)}
      >
        →
      </button>
      {showPageSizeOptions && (
        <select
          aria-label="Rows per page"
          value={pageSize}
          onChange={(event) =>
            table.onPageSizeChange(Number(event.currentTarget.value))
          }
        >
          {pageSizeOptions.map((size) => (
            <option key={size} value={size}>
              {size} rows
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

// Keep React Table mounted across layout changes so its sort, filter and page
// state is shared by the desktop table and the mobile cards.
export default class ResponsiveTable extends Component<
  any,
  { compact: boolean }
> {
  state = { compact: compactScreen.matches };
  private container: HTMLDivElement;

  componentDidMount() {
    compactScreen.addListener(this.updateLayout);
  }

  componentWillUnmount() {
    compactScreen.removeListener(this.updateLayout);
  }

  updateLayout = () => this.setState({ compact: compactScreen.matches });

  render() {
    const {
      cardFields,
      onRefresh,
      columns,
      data,
      filterable,
      total,
      ...props
    } = this.props;
    const { compact } = this.state;
    // Only admin responses include this field, even when the lookup missed.
    const hasLocation = data.some((row) =>
      Object.prototype.hasOwnProperty.call(row, 'location'),
    );
    const visibleColumns = hasLocation ? [...columns, locationColumn] : columns;
    const expandable = !compact && filterable;
    return (
      <ReactTable
        {...props}
        data={data}
        columns={visibleColumns}
        SubComponent={
          expandable
            ? ({ row }) => <RowDetails row={row} columns={visibleColumns} />
            : undefined
        }
        ExpanderComponent={Expander}
      >
        {(state, renderTable, table) => {
          const tools = (
            <Tools
              state={state}
              table={table}
              onRefresh={onRefresh}
              compact={compact}
              filterable={filterable}
              total={total}
            />
          );
          if (!compact) {
            return (
              <section className="table-panel">
                {(filterable || onRefresh) && tools}
                {renderTable()}
              </section>
            );
          }

          return (
            <div
              className="card-list"
              ref={(el) => {
                this.container = el;
              }}
            >
              {tools}
              {state.loading && <div role="status">Loading…</div>}
              {!state.loading && !state.pageRows.length && (
                <div role="status">No results</div>
              )}
              <div className="card-grid">
                {state.pageRows.map((row) => (
                  <Card
                    key={row._original._id || row._index}
                    columns={state.allVisibleColumns}
                    row={row}
                    fields={cardFields}
                  />
                ))}
              </div>
              {state.showPagination && (
                <Pager
                  state={state}
                  table={table}
                  onPageChange={(page) => {
                    table.onPageChange(page);
                    this.container.scrollIntoView();
                  }}
                />
              )}
            </div>
          );
        }}
      </ReactTable>
    );
  }
}
