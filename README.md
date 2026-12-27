# stats-react

## Overview

Frontend counterpart for [stats-node](https://github.com/rebelvg/stats-node) server.
Built with React, it's a single page application for rendering data from stats-node API. Supports all kinds of sorting, filtering operations that the API supports itself and other operations like drawing connection graphs, logging in, etc.

### Requirements

- Node.js LTS
- Yarn

## Usage

### Run

```
yarn install
yarn start
```

### Build

```
yarn build
```

## Deployment

GitHub Actions builds and deploys `dist` to Azure Static Web Apps on pushes to
`master`. You can also run the workflow manually from `master`.

In the repository's Actions secrets and variables, set the secret
`AZURE_STATIC_WEB_APPS_STATS_API_TOKEN` to the stats site's deployment token.
Set the optional variable `STATS_HOST` to override the default API base URL
`https://stats-api.klpq.io/v1`.

## Live Example

> http://stats.klpq.io/streams
