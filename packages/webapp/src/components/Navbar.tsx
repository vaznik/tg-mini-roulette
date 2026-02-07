"use client";

import Link from "next/link";

export default function Navbar() {
  return (
    <nav style={{ display: "flex", gap: 12, padding: 12, borderBottom: "1px solid #ddd" }}>
      <Link href="/lobby">Lobby</Link>
      <Link href="/create">Create</Link>
      <Link href="/staking">Staking</Link>
      <Link href="/settings">Settings</Link>
      <Link href="/referrals">Referrals</Link>
    </nav>
  );
}
