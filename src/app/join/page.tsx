"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function JoinPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [member, setMember] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [nextReward, setNextReward] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // 📱 Normalize phone number
    const cleanPhone = phone.replace(/\D/g, "");
    const formattedPhone = cleanPhone.startsWith("0")
      ? "27" + cleanPhone.slice(1)
      : cleanPhone;

    // 🔍 Check if member exists
    const { data: existingMember } = await supabase
      .from("members")
      .select("*")
      .eq("phone_number", formattedPhone)
      .single();

    let currentMember = existingMember;

    // 🆕 If not exists → create
    if (!existingMember) {
      const { data, error } = await supabase
        .from("members")
        .insert([
          {
            name,
            phone_number: formattedPhone,
          },
        ])
        .select()
        .single();

      if (error) {
        console.error(error);
        alert("Error joining.");
        setLoading(false);
        return;
      }

      currentMember = data;
    }

    // 🎁 Fetch rewards and calculate next reward
    const { data: rewards } = await supabase
      .from("rewards")
      .select("*")
      .order("points_required", { ascending: true });

    if (rewards && currentMember) {
      const next = rewards.find(
        (r: any) => r.points_required > currentMember.points
      );
      setNextReward(next);
    }

    setMember(currentMember);
    setLoading(false);
  };

  // 🎉 MEMBER PROFILE VIEW
  if (member) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <div className="text-center space-y-4">

          <h1 className="text-3xl font-bold">
            Welcome back {member.name} 🌿
          </h1>

          <p className="text-xl">
            Points: {member.points}
          </p>

          {nextReward && (
            <p className="text-green-400">
              Next Reward: {nextReward.reward_name} (
              {nextReward.points_required} pts)
            </p>
          )}

          <p className="text-gray-400">
            Show your phone number in-store to earn more points.
          </p>

        </div>
      </div>
    );
  }

  // 📝 JOIN FORM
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
          type="submit"
          disabled={loading}
          className="w-full bg-green-500 hover:bg-green-600 p-3 rounded-lg font-semibold disabled:opacity-50"
        >
          {loading ? "Joining..." : "Join Membership"}
        </button>
      </form>
    </div>
  );
}