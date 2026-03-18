"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function JoinPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [member, setMember] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [nextReward, setNextReward] = useState<any>(null);
  const [rewards, setRewards] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [hasSavedPhone, setHasSavedPhone] = useState(false);

  // 🔥 Auto-fill returning user
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedPhone = localStorage.getItem("member_phone");

      if (savedPhone) {
        setPhone(savedPhone);
        setHasSavedPhone(true);
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const cleanPhone = phone.replace(/\D/g, "");
      const formattedPhone = cleanPhone.startsWith("0")
        ? "27" + cleanPhone.slice(1)
        : cleanPhone;

      localStorage.setItem("member_phone", formattedPhone);

      // 🔍 Find member
      const { data: existingMember } = await supabase
        .from("members")
        .select("*")
        .eq("phone_number", formattedPhone)
        .single();

      let currentMember = existingMember;

      // 🆕 Create if new
      if (!existingMember) {
        const { data, error } = await supabase
          .from("members")
          .insert([
            {
              name,
              phone_number: formattedPhone,
              points: 0,
            },
          ])
          .select()
          .single();

        if (error) throw error;

        currentMember = data;
      }

      // 🎁 Fetch rewards
      const { data: rewardsData, error: rewardsError } = await supabase
        .from("rewards")
        .select("*")
        .order("points_required", { ascending: true });

      if (rewardsError) throw rewardsError;

      setRewards(rewardsData || []);

      // 🎯 Find next reward
      const next = rewardsData?.find(
        (r: any) => r.points_required > currentMember.points
      );

      setNextReward(next || null);
      setMember(currentMember);
    } catch (err) {
      console.error(err);
      setErrorMsg("Something went wrong. Try again.");
    }

    setLoading(false);
  };

  // 🎉 MEMBER PROFILE VIEW
  if (member) {
    const progress = nextReward
      ? Math.min(
          (member.points / nextReward.points_required) * 100,
          100
        )
      : 100;

    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white px-4">
        <div className="bg-white/10 p-8 rounded-2xl shadow-lg w-80 text-center space-y-5">

          <h1 className="text-2xl font-bold">
            {member.name} 🌿
          </h1>

          <p className="text-lg">
            Points: <span className="font-bold">{member.points}</span>
          </p>

          {/* NEXT REWARD */}
          {nextReward ? (
            <>
              <p className="text-green-400 text-sm">
                Next Reward: {nextReward.reward_name}
              </p>

              <p className="text-xs text-gray-400">
                {member.points} / {nextReward.points_required} points
              </p>

              <div className="w-full bg-gray-700 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </>
          ) : (
            rewards.length > 0 && (
              <p className="text-green-400 text-sm">
                🎉 All rewards unlocked!
              </p>
            )
          )}

          {/* 🏆 REWARDS LIST */}
          <div className="text-left mt-4 space-y-2">
            <p className="text-sm font-semibold text-gray-300">
              Rewards
            </p>

            {rewards.map((reward) => {
              const unlocked = member.points >= reward.points_required;

              return (
                <div
                  key={reward.id}
                  className={`flex justify-between text-sm p-2 rounded-lg ${
                    unlocked
                      ? "bg-green-500/20 text-green-400"
                      : "bg-white/5 text-gray-400"
                  }`}
                >
                  <span>{reward.reward_name}</span>
                  <span>{reward.points_required} pts</span>
                </div>
              );
            })}
          </div>

          <p className="text-gray-400 text-xs">
            Show your phone number in-store to earn points.
          </p>

          <button
            onClick={() => {
              setMember(null);
              localStorage.removeItem("member_phone");
              setHasSavedPhone(false);
              setPhone("");
            }}
            className="text-xs text-gray-500 underline"
          >
            Not you?
          </button>
        </div>
      </div>
    );
  }

  // 📝 JOIN FORM
  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white/10 p-8 rounded-2xl shadow-lg space-y-5 w-80"
      >
        <h1 className="text-2xl font-bold text-center">
          Join PotAround 🌿
        </h1>

        <p className="text-sm text-gray-300 text-center">
          Earn rewards & exclusive drops
        </p>

        {!hasSavedPhone && (
          <input
            type="text"
            placeholder="Name"
            className="w-full p-3 rounded-lg bg-black text-white border border-gray-600"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          type="text"
          placeholder="Phone Number"
          className="w-full p-3 rounded-lg bg-black text-white border border-gray-600"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />

        {errorMsg && (
          <p className="text-red-400 text-xs text-center">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-500 hover:bg-green-600 p-3 rounded-lg font-semibold disabled:opacity-50 transition"
        >
          {loading ? "Loading..." : "Continue"}
        </button>
      </form>
    </div>
  );
}