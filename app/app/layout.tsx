import type { ReactNode } from "react";

import { AppShell } from "@/components/app-shell";
import { PageFrame } from "@/components/page-frame";

export default function ProductLayout({ children }: { children: ReactNode }) {
  return (
    <AppShell>
      <PageFrame>{children}</PageFrame>
    </AppShell>
  );
}
