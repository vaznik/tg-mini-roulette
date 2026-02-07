"use client";

import { useEffect, useState } from "react";
import { api } from "../../lib/api";

export default function Lobby() {
  const [rooms, setRooms] = useState<any[]>([]);
  useEffect(() => {
    api<any[]>("/rooms").then(setRooms).catch(console.error);
  }, []);

  return (
    <div>
      <h2>Lobby</h2>
      {rooms.map((r) => (
        <div key={r.id} style={{ border: "1px solid #ccc", padding: 12, borderRadius: 8, marginBottom: 10 }}>
          <div><b>{r.gameType}</b> • {r.currency} • stake: {r.stakeAmount}</div>
          <div>{r.players}/{r.maxPlayers} • startOnFill: {String(r.startOnFill)}</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>seed hash: {r.serverSeedHash}</div>
          <a href={`/room/${r.id}`}>Open</a>
        </div>
      ))}
    </div>
  );
}
