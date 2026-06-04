"use client"
import { useState } from "react"
import SlotMachine from "@/components/SlotMachine"
import Roulette from "@/components/Roulette"
import StatsSidebar from "@/components/StatsSidebar"

export default function Home() {
  const [activeGame, setActiveGame] = useState<"slots" | "roulette">("slots")

  return (
    <main className="min-h-screen bg-[#080808] text-white">
      {/* Header */}
      <header className="border-b border-[#1a1a1a] px-8 py-4 flex items-center justify-between">
        <div>
          <h1 className="font-playfair text-2xl text-amber-400 tracking-widest">
            VAULT CASINO
          </h1>
        </div>

        {/* Game Tabs */}
        <div className="flex gap-2 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
          <button
            onClick={() => setActiveGame("slots")}
            className={`px-6 py-2 rounded-lg font-bold text-sm transition ${
              activeGame === "slots"
                ? "bg-amber-600 text-black"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            🎰 Slots
          </button>
          <button
            onClick={() => setActiveGame("roulette")}
            className={`px-6 py-2 rounded-lg font-bold text-sm transition ${
              activeGame === "roulette"
                ? "bg-green-700 text-white"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            🎡 Roulette
          </button>
        </div>

      </header>

      {/* Layout */}
      <div className="flex gap-8 p-8 justify-center">
        <div className="flex-1 flex justify-center">
          {activeGame === "slots" ? <SlotMachine /> : <Roulette />}
        </div>
        <StatsSidebar />
      </div>
    </main>
  )
}
