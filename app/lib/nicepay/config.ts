import "server-only";

export const NICEPAY_SELLERS = [
  {
    sellersId: "SEL123",
    sellersNm: "Sellers 1",
    sellersEmail: "sellers@test.com",
    sellersAddress: {
      sellerNm: "Sellers",
      sellerLastNm: "1",
      sellerAddr: "jalan berbangsa 1",
      sellerCity: "Jakarta Barat",
      sellerPostCd: "12344",
      sellerPhone: "08123456789",
      sellerCountry: "ID",
    },
  },
] as const;

export function resolveStoreUrls() {
  const configuredBaseUrl = process.env.STORE_URL ?? "http://localhost:3000";
  const normalizedBaseUrl = configuredBaseUrl.replace(/\/$/, "");

  return {
    callBackUrl: `${normalizedBaseUrl}/result`,
    dbProcessUrl: `${normalizedBaseUrl}/api/webhook`,
  };
}