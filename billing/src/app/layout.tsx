import "./globals.css";

export const metadata = {
  title: "SmartBilling",
  description: "Smart Billing & Invoicing for modern businesses",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}