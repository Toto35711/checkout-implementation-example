import "server-only";

import { createHmac } from "node:crypto";

export const CART_COOKIE_NAME = "furrchase_cart";
const SIGNING_SECRET = process.env.CART_SIGNING_SECRET ?? "furrchase-demo-secret";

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
  customer: {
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
};

export const PRODUCTS: Product[] = [
  {
    id: "nicy-featured-tee",
    name: "Nicy Limited Tee",
    price: 80000,
    imageSrc: "https://demo.tototrapsilo.id/shirt/nice-y-shirt.png",
    imageAlt: "Limited Nicy T-shirt with the cat mascot print",
  },
  {
    id: "nicy-cap",
    name: "Nicy Everyday Cap",
    price: 120000,
    imageSrc: "https://demo.tototrapsilo.id/cap/nicy-cap.png",
    imageAlt: "Nicy cap product image",
  },
  {
    id: "nicy-plush",
    name: "Nicy Plushie",
    price: 125000,
    imageSrc: "https://demo.tototrapsilo.id/plushie/nicy-plushie.png",
    imageAlt: "Nicy cat plushie product photo",
  },
  {
    id: "nicy-tote-bag",
    name: "Nicy Canvas Tote",
    price: 149000,
    imageSrc: "https://demo.tototrapsilo.id/tote-bag/nicy-tote-bag.png",
    imageAlt: "Nicy tote bag with printed mascot",
  },
    {
    id: "nicy-tee",
    name: "Nicy T-Shirt",
    price: 68000,
    imageSrc: "https://demo.tototrapsilo.id/shirt/nice-y-shirt.png",
    imageAlt: "Nicy cat mascot printed on a T-shirt",
  },
  {
    id: "nicy-keychain",
    name: "Nicy Acrylic Keychain",
    price: 59000,
    imageSrc: "https://demo.tototrapsilo.id/plushie/nicy-plushie.png",
    imageAlt: "Nicy keychain closeup photo",
  },
  {
    id: "nicy-hoodie",
    name: "Nicy Cozy Hoodie",
    price: 289000,
    imageSrc: "https://demo.tototrapsilo.id/shirt/nicy-shirt.png",
    imageAlt: "Nicy hoodie mockup with mascot print",
  },
];

export function getProductById(productId: string) {
  return PRODUCTS.find((product) => product.id === productId);
}

function cartFallback(): Cart {
  return { items: [] };
}

function sign(value: string) {
  return createHmac("sha256", SIGNING_SECRET).update(value).digest("base64url");
}

function toBase64Url(input: string) {
  return Buffer.from(input, "utf8").toString("base64url");
}

function fromBase64Url(input: string) {
  return Buffer.from(input, "base64url").toString("utf8");
}

export function buildSignedCartCookie(cart: Cart) {
  const normalized: Cart = {
    items: cart.items
      .filter((item) => getProductById(item.productId))
      .map((item) => ({
        productId: item.productId,
        quantity: Math.max(1, Math.floor(item.quantity)),
      })),
  };

  // Deliberate demo simplification: we keep cart state in a signed cookie so readers can understand
  // the complete flow without adding a database or client-side state management.
  const payload = toBase64Url(JSON.stringify(normalized));
  const signature = sign(payload);
  return `${payload}.${signature}`;
}

export function readCartFromCookie(cookieValue?: string): Cart {
  if (!cookieValue) {
    return cartFallback();
  }

  const [payload, signature] = cookieValue.split(".");
  if (!payload || !signature || sign(payload) !== signature) {
    return cartFallback();
  }

  try {
    const parsed = JSON.parse(fromBase64Url(payload)) as Cart;
    if (!parsed || !Array.isArray(parsed.items)) {
      return cartFallback();
    }

    return {
      items: parsed.items
        .filter(
          (item) =>
            typeof item?.productId === "string" &&
            Number.isFinite(item?.quantity) &&
            getProductById(item.productId),
        )
        .map((item) => ({
          productId: item.productId,
          quantity: Math.max(1, Math.floor(item.quantity)),
        })),
    };
  } catch {
    return cartFallback();
  }
}

export function getCartLines(cart: Cart) {
  return cart.items
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) {
        return null;
      }

      return {
        product,
        quantity: item.quantity,
        lineTotal: product.price * item.quantity,
      };
    })
    .filter((line): line is NonNullable<typeof line> => Boolean(line));
}

export function formatIdr(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildCheckoutPayload(lines: ReturnType<typeof getCartLines>): CheckoutPayload {
  const amount = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const orderReference = `NICEPAY-SHOP-${Date.now()}`;
  const customerName = "Demo Shopper";
  const customerEmail = "shopper@example.com";
  const customerPhone = "081234567890";
  const customerAddress = {
    address: "Jalan Demo No. 1",
    city: "Jakarta",
    state: "DKI Jakarta",
    postCode: "10110",
    country: "Indonesia",
  };

  return {
    orderReference,
    currency: "IDR",
    amount,
    items: lines.map((line) => ({
      id: line.product.id,
      name: line.product.name,
      qty: line.quantity,
      unitPrice: line.product.price,
      lineTotal: line.lineTotal,
      imageSrc: line.product.imageSrc,
    })),
    customer: {
      name: customerName,
      email: customerEmail,
      phone: customerPhone,
      billingAddress: customerAddress,
      deliveryAddress: customerAddress,
    },
  };
}