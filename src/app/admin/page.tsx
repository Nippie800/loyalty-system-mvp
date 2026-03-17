"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function AdminPage() {
  const [phone, setPhone] = useState("");
  const [member, setMember] = useState<any>(null);
  const [pointsToAdd, setPointsToAdd] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    const cleanPhone = phone.replace(/\D/g, "");

    const formattedPhone = cleanPhone.startsWith("0")
      ? "27" + cleanPhone.slice(1)
      : cleanPhone;

    const { data, error } = await supabase
      .from("members")
      .select("*")
      .eq("phone_number", formattedPhone)
      .single();

    if (error) {
      alert("Member not found");
      setMember(null);
      return;
    }

    setMember(data);
  };

  const handleAddPoints = async () => {
    if (!member) return;

    setLoading(true);

    const newPoints = member.points + Number(pointsToAdd);

    const { error } = await supabase
      .from("members")
      .update({ points: newPoints })
      .eq("id", member.id);

    if (error) {
      alert("Error updating points");
      setLoading(false);
      return;
    }

    setMember({ ...member, points: newPoints });
    setPointsToAdd(0);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">
      <div className="bg-white/10 p-8 rounded-2xl space-y-6 w-96">

        <h1 className="text-2xl font-bold text-center">
          Admin Panel 🌿
        </h1>

        {/* Search */}
        <div className="space-y-2">
          <input
            type="text"
            placeholder="Enter phone number"
            className="w-full p-3 rounded-lg bg-black border border-gray-600"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <button
            onClick={handleSearch}
            className="w-full bg-blue-500 p-3 rounded-lg"
          >
            Search Member
          </button>
        </div>

        {/* Member Info */}
        {member && (
          <div className="space-y-4 border-t border-gray-600 pt-4">

            <div>
              <p className="text-lg font-semibold">{member.name}</p>
              <p className="text-gray-400">
                Points: {member.points}
              </p>
            </div>

            {/* Add Points */}
            <input
              type="number"
              placeholder="Add points"
              className="w-full p-3 rounded-lg bg-black border border-gray-600"
              value={pointsToAdd}
              onChange={(e) => setPointsToAdd(Number(e.target.value))}
            />

            <button
              onClick={handleAddPoints}
              disabled={loading}
              className="w-full bg-green-500 p-3 rounded-lg disabled:opacity-50"
            >
              {loading ? "Updating..." : "Confirm"}
            </button>

          </div>
        )}
      </div>
    </div>
  );
}