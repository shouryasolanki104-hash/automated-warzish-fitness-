"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "sonner";
import { ChatWidget } from "./ChatWidget";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      {children}
      <Toaster
        position="top-right"
        theme="dark"
        toastOptions={{
          style: {
            background: "#121216",
            border: "1px solid rgba(255,255,255,0.1)",
            color: "#fff",
          },
        }}
      />
      <ChatWidget />
    </SessionProvider>
  );
}
