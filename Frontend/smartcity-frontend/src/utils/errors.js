// The backend answers business errors with { status: "error", message }.
// Bean-validation failures come back as Spring's default 400 body (no message).
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;

  if (!error.response) {
    if (error.code === 'ERR_NETWORK') {
      return 'Cannot reach the server. Check that the backend is running on port 8085.';
    }
    return error.message || fallback;
  }

  const { status, data } = error.response;
  if (data && typeof data === 'object' && typeof data.message === 'string' && data.message) {
    return data.message;
  }

  if (status === 400) return 'Some of the details are not valid. Please check the form.';
  if (status === 401) return 'Your session has expired. Please sign in again.';
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return 'We could not find what you were looking for.';
  if (status === 413) return 'That file is too large.';
  if (status >= 500) return 'The server ran into a problem. Please try again.';
  return fallback;
}

export const statusOf = (error) => (error && error.response ? error.response.status : undefined);
