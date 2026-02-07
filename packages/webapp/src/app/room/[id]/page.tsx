"use client";

import { useEffect, useState } from "react";
import { api } from "../../../lib/api";

export default function RoomPage({ params }: { params: { id: string } }) {
  const roomId = params.id;
  const [me, setMe] = useState<any>(null);
  const [rooms, setRooms] = useState<any[]>([]);
  const [room, setRoom] = useState<any>(null);

  useEffect(() => {
    api("/me").then(setMe).catch(console.error);
    api<any[]>("/rooms").then((rs) => {
      setRooms(rs);
      setRoom(rs.find(x => x.id === roomId));
    }).catch(console.error);
  }, [roomId]);

  async function join() {
    await api("/rooms/join", { method: "POST", body: JSON.stringify({ roomId, clientSeed: `c_${Date.now()}` }) });
    alert("Joined. Now pay deposit.");
  }

  async function payStars() {
    // create pending deposit
    const dep = await api<{depositId:string, amountXtr:string}>("/payments/stars/create", {
      method: "POST",
      body: JSON.stringify({ roomId })
    });

    // IMPORTANT: In real flow backend/bot should issue invoice link.
    // Simplified: instruct user to open bot and pay invoice (you'll implement invoice sending).
    alert(`Создан депозит ${dep.depositId}. Теперь бот должен прислать инвойс на ${dep.amountXtr} XTR.`);
  }

  async function payTon() {
    const dep = await api<{depositId:string, amountTon:string}>("/payments/ton/create", {
      method: "POST",
      body: JSON.stringify({ roomId })
    });
    alert(`Создан TON депозит ${dep.depositId} на ${dep.amountTon}. Реализуй TonConnect отправку с comment = depositId, затем дерни /payments/ton/confirm`);
  }

  if (!room) return <div>Loading...</div>;

  return (
    <div>
      <h2>Room {roomId}</h2>
      <div><b>{room.gameType}</b> • {room.currency} • stake {room.stakeAmount}</div>
      <div style={{ fontSize: 12, opacity: 0.7 }}>seed hash: {room.serverSeedHash}</div>

      <button onClick={join}>Join</button>

      {room.currency === "STARS" || room.currency === "GIFT_MODE" ? (
        <button onClick={payStars}>Pay (Stars)</button>
      ) : (
        <button onClick={payTon}>Pay (TON)</button>
      )}

      <div style={{ marginTop: 16, fontSize: 12, opacity: 0.8 }}>
        Gift-mode: пользователь конвертирует Gifts → Stars и платит Stars. :contentReference[oaicite:9]{index=9}
      </div>
    </div>
  );
}
