export type Product = {
  id: string;
  name: string;
  price: number;
  imageSrc: string;
  imageAlt: string;
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type Cart = {
  items: CartItem[];
};

export type CartLine = {
  product: Product;
  quantity: number;
  lineTotal: number;
};

export type Customer = {
  name: string;
  email: string;
  phone: string;
  billingAddress: {
    address: string;
    city: string;
    state: string;
    postCode: string;
    country: string;
  };
  deliveryAddress: {
    address: string;
    city: string;
    state: string;
    postCode: string;
    country: string;
  };
};

export type Seller = {
  sellersId: string;
  sellersNm: string;
  sellersEmail: string;
  sellersAddress: {
    sellerNm: string;
    sellerLastNm: string;
    sellerAddr: string;
    sellerCity: string;
    sellerPostCd: string;
    sellerPhone: string;
    sellerCountry: string;
  };
};

export type NicepayRegistrationPayload = {
  timeStamp: string;
  iMid: string;
  payMethod: string;
  currency: string;
  amt: string;
  referenceNo: string;
  callBackUrl: string;
  dbProcessUrl: string;
  goodsNm: string;
  description: string;
  merchantToken: string;
  userIP: string;
  cartData: string;
  sellers: string;
  mitraCd: string;
  msId: string;
  msFee: string;
  msFeeType: string;
  escrowCl: string;
};

export type NicepayRegistrationResponse = {
  resultCd?: string;
  resultMsg?: string;
  tXid?: string;
  paymentURL?: string;
  redirectUrl?: string;
  url?: string;
};

export type NicepayCheckoutResult = {
  redirectUrl: string;
  referenceNo: string;
  response: NicepayRegistrationResponse;
};

export type Status = "success" | "failed" | "pending";

export type GatewayStatusResponse = {
  reference: string;
  status: Status;
  amount: number;
  currency: string;
  message: string;
  tXid?: string;
  transactionDate?: string;
  transactionTime?: string;
  description?: string;
  billingName?: string;
  goodsName?: string;
  bankCode?: string;
  accountNo?: string;
};

export type NicepayTransactionStatusPayload = {
  timestamp: string;
  tXid: string;
  iMid: string;
  referenceNo: string;
  amt: string;
  merchantToken: string;
}

export type NicepayTransactionStatusResponse = {
  resultCd?: string;
  resultMsg?: string;
  tXid?: string;
  referenceNo?: string;
  amt?: string;
}