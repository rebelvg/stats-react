import React from 'react';
import ReactDOM from 'react-dom';
import { Provider } from 'react-redux';
import injectTapEventPlugin from 'react-tap-event-plugin';
import { BrowserRouter } from 'react-router-dom';
import App from './modules/App/Containers/App/App';
import store from './store';
import 'normalize.css/normalize.css';
import 'bootstrap/dist/css/bootstrap.css';
import 'react-table/react-table.css';
import './theme.css';
import './mobile.css';
import './dashboard.css';
import './modules/Timeline/timeline.css';

injectTapEventPlugin();

// Discard cached admin responses when another tab changes accounts.
window.addEventListener('storage', (event) => {
  if (event.key === 'token' || event.key === null) window.location.reload();
});

window.addEventListener('pageshow', (event) => {
  if (event.persisted) window.location.reload();
});

const appElement = document.createElement('div');
appElement.setAttribute('id', 'app');
document.body.appendChild(appElement);

ReactDOM.render(
  <Provider store={store}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </Provider>,
  document.getElementById('app'),
);
