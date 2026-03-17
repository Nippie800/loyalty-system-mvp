"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabaseClient";
export default function JoinPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [joined, setJoined] = useState(false);

  const cleanPhone = phone.replace(/\D/g, "");

  const formattedPhone = cleanPhone.startsWith("0")
  ? "27" + cleanPhone.slice(1)
  : cleanPhone;

  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const { data: existing } = await supabase
    .from("members")
    .select("*")
    .eq("phone_number", phone)
    .single();

  if (existing) {
    setJoined(true);
    return;
  }

  const { data, error } = await supabase
    .from("members")
    .insert([
      {
        name,
        phone_number: formattedPhone,
      },
    ]);

  if (error) {
    console.error("Insert error:", error);
    alert("Something went wrong.");
    return;
  }

  setJoined(true);
  setLoading(true);
};

  if (joined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold">Welcome to PotAround 🌿</h1>
          <p>Your Points: 0</p>
          <p className="text-gray-400">
            Show your phone number when you purchase to earn points.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">
      <form
        onSubmit={handleSubmit}
        className="bg-white/10 p-8 rounded-2xl shadow-lg space-y-6 w-80"
      >
        <h1 className="text-2xl font-bold text-center">
          Join PotAround 🌿
        </h1>
        <p className="text-sm text-gray-300 text-center">
          Earn rewards and exclusive drops
        </p>

        <input
          type="text"
          placeholder="Name"
          className="w-full p-3 rounded-lg bg-black text-white border border-gray-600"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Phone Number"
          className="w-full p-3 rounded-lg bg-black text-white border border-gray-600"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />

       <button
  disabled={loading}
  className="w-full bg-green-500 p-3 rounded-lg font-semibold disabled:opacity-50"
>
  {loading ? "Joining..." : "Join Membership"}
</button>
        
      </form>
    </div>
  );
}