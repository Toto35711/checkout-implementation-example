import "server-only";

export function resolveStoreUrls() {
  const configuredBaseUrl = process.env.STORE_URL ?? "http://localhost:3000";
  const normalizedBaseUrl = configuredBaseUrl.replace(/\/$/, "");

  return {
    callBackUrl: `${normalizedBaseUrl}/checkout-return`,
    dbProcessUrl: `${normalizedBaseUrl}/api/webhook`,
  };
}