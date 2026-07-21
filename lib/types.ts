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

export type CheckoutPayload = {
  orderReference: string;
  currency: "IDR";
  amount: number;
  items: Array<{
    id: string;
    name: string;
    qty: number;
    unitPrice: number;
    lineTotal: number;
    imageSrc?: string;
  }>;
  customer: Customer;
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