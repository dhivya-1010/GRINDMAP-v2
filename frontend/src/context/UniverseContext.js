import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth } from "./AuthContext";
import { useGrindMap } from "./GrindMapContext";

const UniverseContext = createContext();
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3001";

export function UniverseProvider({ children }) {
  const { session } = useAuth();
  const { platformData, streak } = useGrindMap();
  const accessToken = session?.access_token || null;

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const refreshUniverse = useCallback(async () => {
    if (!accessToken) {
      setOverview(null);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/api/universe/overview`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) {
        throw new Error("Unable to load Developer Universe");
      }
      const data = await res.json();
      setOverview(data);
    } catch (err) {
      setError(err.message || "Universe sync failed");
    } finally {
      setLoading(false);
    }
  }, [accessToken]);

  useEffect(() => {
    refreshUniverse();
  }, [refreshUniverse, platformData.lastSyncedAt, streak.count]);

  const simulateFuture = async ({ scenario, weeks, hoursPerWeek }) => {
    if (!accessToken) return null;
    const res = await fetch(`${API_BASE_URL}/api/universe/simulate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ scenario, weeks, hoursPerWeek }),
    });
    if (!res.ok) throw new Error("Simulation failed");
    return res.json();
  };

  const askAssistant = async (prompt) => {
    if (!accessToken) throw new Error("Authentication required");
    const res = await fetch(`${API_BASE_URL}/api/universe/assistant`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ prompt }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Assistant failed");
    return data;
  };

  const updateMissionStatus = async (mission, nextStatus) => {
    if (!accessToken) return;
    await fetch(`${API_BASE_URL}/api/universe/missions/${mission.mission_key}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        status: nextStatus,
        title: mission.title,
        skillCategory: mission.skill_category,
        difficulty: mission.difficulty,
        rewardXp: mission.reward_xp,
      }),
    });
    setOverview((prev) =>
      prev
        ? {
            ...prev,
            missions: prev.missions.map((m) =>
              m.mission_key === mission.mission_key
                ? { ...m, status: nextStatus }
                : m
            ),
          }
        : prev
    );
  };

  return (
    <UniverseContext.Provider
      value={{
        overview,
        loading,
        error,
        refreshUniverse,
        simulateFuture,
        askAssistant,
        updateMissionStatus,
      }}
    >
      {children}
    </UniverseContext.Provider>
  );
}

export function useUniverse() {
  const ctx = useContext(UniverseContext);
  if (!ctx) {
    throw new Error("useUniverse must be used within a UniverseProvider");
  }
  return ctx;
}
