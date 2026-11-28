import "@fontsource-variable/archivo";
import "@fontsource-variable/inter";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Nav } from "@/components/Nav";
import { StyledRegistry } from "@/components/StyledRegistry";
import { getViewer } from "@/lib/session";

export const metadata: Metadata = {
  title: { default: "VERSUS", template: "%s · VERSUS" },
  description: "Build single-elimination brackets, predict every round and vote matchups to a champion.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const viewer = await getViewer();
  return (
    <html lang="en">
      <body>
        <StyledRegistry>
          <Nav viewer={viewer} />
          {children}
        </StyledRegistry>
      </body>
    </html>
  );
}
