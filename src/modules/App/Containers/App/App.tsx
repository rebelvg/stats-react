import React, { Component } from 'react';
import Header from '../../../Shared/Components/Header/Header';
import Routes from '../../../../routes';

class App extends Component {
  render() {
    return (
      <div>
        <Header />
        <main>
          <Routes />
        </main>
      </div>
    );
  }
}

export default App;
