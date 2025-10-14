// client/src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { Sidebar } from "../components/layout/Sidebar";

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
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: '#161B22',
              color: '#E6EDF3',
              border: '1px solid #30363D',
            },
          }}
        />
        <div className="flex">
          <Sidebar />
          <main className="flex-1 pl-64">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}