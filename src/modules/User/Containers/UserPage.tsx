import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Alert, Button } from 'reactstrap';
import moment from 'moment';
import AdminHeader from '../../Shared/Components/AdminHeader/AdminHeader';

import {
  getAction,
  getError,
  getData,
  getRotation,
  rotateStreamKey,
} from '../../../redux/user';

interface CopyFieldProps {
  label: string;
  prefix?: string;
  secret?: string;
}

function CopyField({ label, prefix = '', secret = '' }: CopyFieldProps) {
  const suffix = secret.length > 8 ? secret.slice(-4) : '';
  const preview = secret ? `${prefix}••••••••${suffix}` : prefix;

  async function copy() {
    try {
      await navigator.clipboard.writeText(prefix + secret);
    } catch {
      // A manual copy prompt would expose the key on screen.
      window.alert('Copy failed. Check clipboard permissions and try again.');
    }
  }

  return (
    <div className="mb-2">
      <div>{label}</div>
      <div className="input-group">
        <input
          className="form-control"
          aria-label={label}
          readOnly
          value={preview}
        />
        <div className="input-group-append">
          <Button color="primary" aria-label={`Copy ${label}`} onClick={copy}>
            Copy
          </Button>
        </div>
      </div>
    </div>
  );
}

@connect(
  (state) => ({
    error: getError(state),
    data: getData(state),
    rotation: getRotation(state),
  }),
  { getAction, rotateStreamKey },
)
class UserPage extends Component<any, any> {
  componentDidMount() {
    this.props.getAction();
  }

  handleRotate = () => {
    if (
      window.confirm(
        'Rotate your stream key? The old key will stop working. Update OBS and any other streaming apps with the new key.',
      )
    ) {
      this.props.rotateStreamKey();
    }
  };

  render() {
    const { user, streamServer } = this.props.data;
    const { error, rotation } = this.props;

    if (error) return <Alert color="danger">{error}</Alert>;
    if (!user) return <Alert color="info">Loading...</Alert>;

    const { name, streamKey } = user;
    const obsPrefix =
      name && streamKey ? `${encodeURIComponent(name)}?key=` : null;
    const encodedKey = streamKey && encodeURIComponent(streamKey);

    return (
      <div className="settings-page">
        <h1 className="page-title">User settings</h1>
        {user.isAdmin && <AdminHeader />}
        <div className="settings-grid">
          <section>
            <h2>Account</h2>
            <dl className="account-info">
              <div>
                <dt>Name</dt>
                <dd>{user.name}</dd>
              </div>
              <div>
                <dt>Admin</dt>
                <dd>{user.isAdmin ? 'Yes' : 'No'}</dd>
              </div>
              <div>
                <dt>Streamer</dt>
                <dd>{user.isStreamer ? 'Yes' : 'No'}</dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{moment(user.createdAt).format('D MMM YYYY, HH:mm')}</dd>
              </div>
            </dl>
            <CopyField label="API Key" secret={user.token} />
            <small className="text-muted">
              Keys are hidden. Use Copy to get the full value.
            </small>
          </section>
          <section>
            <h2>Streaming</h2>
            {streamKey && <CopyField label="Stream Key" secret={streamKey} />}
            {streamServer ? (
              <CopyField label="OBS Server" prefix={streamServer} />
            ) : (
              <Alert color="warning">Streaming server is not configured.</Alert>
            )}
            {obsPrefix ? (
              <div>
                <CopyField
                  label="OBS Stream Key"
                  prefix={obsPrefix}
                  secret={encodedKey}
                />
                {streamServer && (
                  <CopyField
                    label="Full URL for other apps"
                    prefix={`${streamServer}/${obsPrefix}`}
                    secret={encodedKey}
                  />
                )}
              </div>
            ) : (
              <Alert color="warning">
                A name and stream key are required for streaming.
              </Alert>
            )}
            <Button
              color="danger"
              outline
              disabled={rotation === 'pending'}
              onClick={this.handleRotate}
            >
              {rotation === 'pending' ? 'Rotating…' : 'Rotate stream key'}
            </Button>
            {rotation === 'success' && (
              <Alert className="mt-2" color="success">
                Stream key rotated. Update OBS and other apps with the new
                values above.
              </Alert>
            )}
            {rotation === 'failed' && (
              <Alert className="mt-2" color="danger">
                Could not confirm rotation. Reload to check your current key.
              </Alert>
            )}
          </section>
        </div>
      </div>
    );
  }
}

export default UserPage;
