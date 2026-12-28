import React, { Component } from 'react';

const storageKey = 'stats-theme';

function readTheme() {
  const saved = window.localStorage.getItem(storageKey);
  return saved === 'light' || saved === 'dark' ? saved : 'system';
}

class ThemeSelect extends Component {
  private system = window.matchMedia('(prefers-color-scheme: dark)');
  private preference = readTheme();

  componentDidMount() {
    this.applyTheme();
    this.system.addListener(this.applyTheme);
  }

  componentWillUnmount() {
    this.system.removeListener(this.applyTheme);
  }

  applyTheme = () => {
    const systemTheme = this.system.matches ? 'dark' : 'light';
    document.documentElement.dataset.theme =
      this.preference === 'system' ? systemTheme : this.preference;
  };

  render() {
    return (
      <label className="theme-select">
        Theme
        <select
          defaultValue={this.preference}
          onChange={(event) => {
            this.preference = event.currentTarget.value;
            this.applyTheme();
            window.localStorage.setItem(storageKey, this.preference);
          }}
        >
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
    );
  }
}

export default ThemeSelect;
