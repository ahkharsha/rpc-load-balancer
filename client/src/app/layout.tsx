import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "../components/layout/Sidebar";
import { PageWrapper } from "../components/layout/PageWrapper"; // Import the new wrapper

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "LB Operator Dashboard",
  description: "Operator Dashboard for Ethereum RPC Load Balancer",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#0D1117] text-gray-300`}>
        <PageWrapper>
          <div className="flex">
            <Sidebar />
            <main className="flex-1 pl-64">
              {children}
            </main>
          </div>
        </PageWrapper>
      </body>
    </html>
  );
}