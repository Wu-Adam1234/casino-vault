import type { Metadata } from "next"
import { Playfair_Display, DM_Mono } from "next/font/google"
import "./globals.css"

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
})

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
})

export const metadata: Metadata = {
  title: "Vault Casino",
  description: "Online casino — slots and roulette",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#080808]">
        <div className="flex-1">{children}</div>
        <footer className="text-center text-sm text-gray-500 py-4">
          By: Adam Wu
        </footer>
      </body>
    </html>
  )
}
