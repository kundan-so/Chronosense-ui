import { Geist_Mono, Poppins, Lexend } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils";
import { AppStoreProvider } from "@/components/providers/app-store"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"

const lexend = Lexend({ subsets: ["latin"], variable: "--font-sans" })

const poppins = Poppins({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-heading" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", lexend.variable, poppins.variable)}
    >
      <body>
        <ThemeProvider>
          <AppStoreProvider>
            <TooltipProvider>{children}</TooltipProvider>
            <Toaster />
          </AppStoreProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
