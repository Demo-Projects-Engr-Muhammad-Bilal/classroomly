export async function requestJson(
  url,
  { fallbackError = 'Something went wrong. Please try again.', method = 'GET', body } = {},
) {
  const response = await fetch(url, {
    method,
    cache: 'no-store',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || fallbackError);
  return data;
}
