import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Toaster } from "sonner";
import "./globals.css";
import Script from "next/script";
import { Header } from "@/components/global/header";
import { Footer } from "@/components/global/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { CartDrawerProvider } from "@/components/cart/cart-drawer-provider";
import { CART_COOKIE_NAME, getCartLines, readCartFromCookie } from "@/lib/cart";

export const metadata: Metadata = {
  title: "NICEPAY Shop | Demo Store",
  description: "NICEPAY prebuilt checkout integration demo.",
};

const projectId = "xn5th41lkf";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cart = readCartFromCookie(cookieStore.get(CART_COOKIE_NAME)?.value);
  const lines = getCartLines(cart);
  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <Script id="ms-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${projectId}");
          `}
        </Script>
        <CartDrawerProvider>
          <Header />
          <CartDrawer lines={lines} total={total} itemCount={itemCount} />
          {children}
          <Footer />
          <Toaster richColors position="top-center" />
        </CartDrawerProvider>
      </body>
    </html>
  );
}
