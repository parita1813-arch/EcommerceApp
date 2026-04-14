# Ecommerce App (React Native - Assignment)

Mini e-commerce app built with React Native (JavaScript) to demonstrate API integration, pagination, pull-to-refresh, navigation, offline support, and robust UI states.

## Assignment Coverage

- Product listing screen with image, title, price, brand, and category
- Pagination using infinite scroll (`FlatList` + `onEndReached`)
- Pull to refresh (`RefreshControl`)
- Product detail screen with stack navigation
- Offline support with cached list and detail data
- Error handling for API failures, loading states, and empty states

## Tech Stack

- React Native CLI
- React Navigation (`@react-navigation/native`, `@react-navigation/native-stack`)
- Axios for API calls
- AsyncStorage for local caching
- NetInfo for connectivity handling

## Public API

- Base URL: `https://dummyjson.com`
- Product list: `/products?limit=10&skip=0`
- Product detail: `/products/:id`

Response payloads are normalized in the service layer before rendering.

## Setup and Run

### Prerequisites

- Node.js and npm
- React Native environment setup completed
- Android Studio emulator or physical device

### Install dependencies

```sh
npm install
```

### Start Metro

```sh
npm start
```

### Run Android

```sh
npm run android
```

### Run iOS (macOS only)

```sh
bundle install
bundle exec pod install
npm run ios
```

## Project Structure

```text
EcommerceApp/
  App.js
  index.js
  src/
    components/
      ProductCard.js
      StateView.js
    navigation/
      AppNavigator.js
    screens/
      ProductListScreen.js
      ProductDetailScreen.js
    services/
      api.js
      cache.js
    utils/
      network.js
```

### Folder responsibility

- `components`: reusable presentational UI blocks
- `screens`: screen-level business flow and state
- `services`: API and local storage access
- `navigation`: app route definitions
- `utils`: shared helpers (for example network-state helper)

## Implementation Approach

### API handling

- All network requests are isolated in `src/services/api.js`.
- Product data is normalized before exposing it to UI.
- Keeping API code outside screens improves readability and testability.

### State management

- Local screen state via React hooks (`useState`, `useEffect`, `useCallback`, `useRef`).
- Reason: this assignment scope is small; introducing global state would add unnecessary complexity.
- Managed states include:
  - list loading, refresh loading, pagination loading
  - offline/online state
  - error state and cached data fallback

### Pagination strategy

- Page size is fixed and subsequent pages use `skip = currentItems.length`.
- `onEndReached` is guarded to avoid duplicate calls while loading.
- Loading footer is shown during page fetch.

### Pull-to-refresh strategy

- Refresh clears previous list errors and reloads from first page.
- Updated first-page data is persisted to cache.

### Offline support

- Connectivity status is tracked using NetInfo.
- Last successful list and product detail payloads are saved in AsyncStorage.
- Offline behavior:
  - if cache exists: show cached content with offline indicator
  - if cache does not exist: show graceful error state

### Error handling strategy

- Full-screen state for initial load failure (with retry)
- Non-blocking banner for pagination failures on populated list
- Detail screen error fallback with retry action
- Empty state when no products are available

## Data Flow Overview

```mermaid
flowchart TD
  listScreen[ListScreen] --> apiService[apiService]
  apiService --> listScreen
  listScreen --> cacheService[cacheService]
  cacheService --> listScreen
  netInfo[netInfo] --> listScreen
  detailScreen[DetailScreen] --> apiService
  detailScreen --> cacheService
  netInfo --> detailScreen
```

## Test Scenarios (Manual)

- Open app online: first product page loads
- Scroll to bottom: next page appends
- Pull to refresh: first page reloads
- Open product detail: correct product info is shown
- Disable internet:
  - list shows cached products (if available)
  - detail shows cached product (if available)
- Trigger API issue:
  - list shows error state/banner
  - detail shows error + retry action

## Known Limitations

- Cache does not currently have TTL/expiration policy
- No search/filter/sort features (out of assignment scope)
- Minimal automated tests; focus is implementation clarity

## Future Enhancements

- Add cache expiration (TTL) to keep data fresh
- Add unit and integration tests for services and screens
- Improve UI with skeleton loaders for better UX
- Add search and filtering for products
- Optimize FlatList performance for large datasets
