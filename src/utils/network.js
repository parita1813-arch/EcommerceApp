export const isNetworkOffline = state => {
  if (state?.isInternetReachable === null) {
    return false; // treat as "unknown = not offline yet"
  }

  return (
    state?.isConnected === false ||
    state?.isInternetReachable === false
  );
};