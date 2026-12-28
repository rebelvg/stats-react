import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Alert } from 'reactstrap';

import SubscriberWrapper from '../Components/SubscriberWrapper';
import { getAction, getError, getData } from '../../../redux/subscriber';

@connect(
  (state) => ({
    error: getError(state),
    data: getData(state),
  }),
  { getAction },
)
class SubscriberPage extends Component<any, any> {
  componentWillReceiveProps(nextProps) {
    const id = this.props.match.params.id;
    const newId = nextProps.match.params.id;

    if (newId !== id) {
      this.props.getAction(newId);
    }
  }

  componentWillMount(): void {
    const id = this.props.match.params.id;

    this.props.getAction(id);
  }

  render() {
    const { subscriber = null, streams = [] } = this.props.data;
    const { error } = this.props;

    if (error) return <Alert color="danger">{error}</Alert>;

    return (
      <div>
        <div className="section-heading">
          <h1 className="page-title">Subscriber details</h1>
          <button
            className="btn action-button"
            onClick={() => this.props.getAction(this.props.match.params.id)}
          >
            Refresh
          </button>
        </div>
        <SubscriberWrapper subscriber={subscriber} streams={streams} />
      </div>
    );
  }
}

export default SubscriberPage;
