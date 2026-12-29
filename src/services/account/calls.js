// The server of the licences (claude-code-work, issue 52). Only what is listed there is sent: never the data, their names,
// the methods used or the results.

/** `token()` gives the proof of the sign-in. It goes into the body: the server does not get to see an Authorization header. */
export const createCalls = (server, token, { fetch = globalThis.fetch, wait = 20_000 } = {}) => async (action, body = {}) => {
  let response;
  let answer;
  const proof = await token();
  try {
    response = await fetch(`${server}${encodeURIComponent(action)}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      // Without the product the server would start the trial of the Excel add-in.
      body: JSON.stringify({ ...body, product: 'studio', idToken: proof }),
      signal: AbortSignal.timeout(wait),
    });
    answer = await response.json();
  } catch { throw new Error('network'); }
  if (!response.ok) throw new Error(answer?.error ?? 'server');
  return answer;
};
