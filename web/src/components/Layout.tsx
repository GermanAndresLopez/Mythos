import { ReactNode } from "react";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col h-dvh bg-void text-parchment overflow-hidden">
      {children}
    </div>
  );
}
