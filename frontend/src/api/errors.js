export function getApiErrorMessage(error, fallback) {
  if (error.response?.data?.message) return error.response.data.message;

  if (!error.response || error.code === "ERR_NETWORK") {
    return "Could not reach the Field Desk API. Check the API URL and Nginx proxy.";
  }

  return fallback;
}
