import "server-only";

export const NICEPAY_MERCHANT_PROFILE = {
  billing: {
    name: "Ilman Majid Abdul Qodir",
    phone: "089501515444",
    email: "ilman.majid@nicepay.co.id",
    address: "Nicepay Company",
    city: "Nicepay City",
    state: "Jakarta",
    postCode: "12345",
    country: "Indonesia",
  },
  delivery: {
    name: "email@merchant.com",
    phone: "12345678",
    address: "Jalan Bukit Berbunga 22",
    city: "Jakarta",
    state: "DKI Jakarta",
    postCode: "12345",
    country: "Indonesia",
  },
  sellers: [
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
  ],
} as const;

export function resolveStoreUrls() {
  const configuredBaseUrl = process.env.STORE_URL ?? "http://localhost:3000";
  const normalizedBaseUrl = configuredBaseUrl.replace(/\/$/, "");

  return {
    callBackUrl: `${normalizedBaseUrl}/result`,
    dbProcessUrl: `${normalizedBaseUrl}/api/webhook`,
  };
}
