"use client";

import { useState } from "react";
import { api } from "../../lib/api";

export default function Create() {
  const [currency, setCurrency] = useState<"STARS"|"TON"|"GIFT_MODE">("STARS");
  const [stakeAmount, setStakeAmount] = useState("10");
  const [maxPlayers, setMaxPlayers] = useState(10);
  const [gameType, setGameType] = useState<"ROULETTE"|"COINFLIP">("ROULETTE");

  async function submit() {
    const r = await api<{roomId:string}>("/rooms", {
      method: "POST",
      body: JSON.stringify({ currency, stakeAmount, maxPlayers, startInSeconds: 60, gameType })
    });
    location.href = `/room/${r.roomId}`;
  }

  return (
    <div>
      <h2>Create room</h2>
      <div>
        Currency:
        <select value={currency} onChange={(e)=>setCurrency(e.target.value as any)}>
          <option value="STARS">Stars</option>
          <option value="TON">TON</option>
          <option value="GIFT_MODE">Gift-mode (deposit via Stars)</option>
        </select>
      </div>
      <div>
        Stake: <input value={stakeAmount} onChange={(e)=>setStakeAmount(e.target.value)} />
      </div>
      <div>
        Players: <input type="number" value={maxPlayers} onChange={(e)=>setMaxPlayers(Number(e.target.value))} />
      </div>
      <div>
        Game:
        <select value={gameType} onChange={(e)=>setGameType(e.target.value as any)}>
          <option value="ROULETTE">Roulette</option>
          <option value="COINFLIP">Coinflip</option>
        </select>
      </div>
      <button onClick={submit}>Create</button>
    </div>
  );
}
