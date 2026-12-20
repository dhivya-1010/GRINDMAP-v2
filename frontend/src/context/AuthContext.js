import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { supabase, isSupabaseConfigured } from "../supabaseClient";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [dbProfile, setDbProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const lastFetchedUserIdRef = useRef(null);

  const fetchProfile = useCallback(async (authUser) => {
    if (!authUser?.id) {
      setDbProfile(null);
      lastFetchedUserIdRef.current = null;
      return null;
    }
    if (lastFetchedUserIdRef.current === authUser.id) {
      return null;
    }
    lastFetchedUserIdRef.current = authUser.id;

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, created_at, updated_at")
        .eq("id", authUser.id)
        .maybeSingle();

      if (!error && data) {
        setDbProfile(data);
        return data;
      }
    } catch {
      // Non-fatal: fallback to authUser fields
    }
    return null;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(async ({ data: { session: initialSession } }) => {
      if (!mounted) return;
      setSession(initialSession || null);
      setUser(initialSession?.user || null);
      if (initialSession?.user) {
        await fetchProfile(initialSession.user);
      }
      if (mounted) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!mounted) return;

      if (event === "PASSWORD_RECOVERY") {
        setIsPasswordRecovery(true);
      } else if (event === "SIGNED_OUT") {
        setIsPasswordRecovery(false);
      }

      setSession(nextSession || null);
      setUser(nextSession?.user || null);

      if (nextSession?.user) {
        await fetchProfile(nextSession.user);
      } else {
        setDbProfile(null);
        lastFetchedUserIdRef.current = null;
      }

      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signUp = async ({ fullName, email, password }) => {
    if (!supabase) {
      return {
        data: null,
        error: {
          message:
            "Supabase is not configured. Add REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY in Vercel Environment Variables and redeploy.",
        },
      };
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/#/login`,
        data: {
          full_name: fullName.trim(),
        },
      },
    });
    return { data, error };
  };

  const signIn = async ({ email, password }) => {
    if (!supabase) {
      return {
        data: null,
        error: {
          message:
            "Supabase is not configured. Add REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY in Vercel Environment Variables and redeploy.",
        },
      };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    return { data, error };
  };

  const signInWithGoogle = async () => {
    if (!supabase) {
      return {
        data: null,
        error: { message: "Supabase is not configured." },
      };
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/#/dashboard`,
      },
    });
    return { data, error };
  };

  const signOut = async () => {
    setIsPasswordRecovery(false);
    if (!supabase) return { error: null };
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  const resendVerificationEmail = async (email) => {
    const { data, error } = await supabase.auth.resend({
      type: "signup",
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/#/login`,
      },
    });
    return { data, error };
  };

  const resetPasswordForEmail = async (email) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: `${window.location.origin}/#/reset-password`,
      }
    );
    return { data, error };
  };

  const updatePassword = async (newPassword) => {
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (!error) {
      setIsPasswordRecovery(false);
    }
    return { data, error };
  };

  const updateUserProfile = async (updates) => {
    const { data, error } = await supabase.auth.updateUser({
      data: {
        full_name: updates.fullName,
        username: updates.username,
        bio: updates.bio,
        visibility: updates.visibility,
      },
    });
    if (!error && data?.user) {
      setUser(data.user);
    }
    return { data, error };
  };

  const profile = user
    ? {
        id: user.id,
        email: dbProfile?.email || user.email,
        fullName:
          user.user_metadata?.full_name ||
          (user.email ? user.email.split("@")[0] : "Developer"),
        username:
          user.user_metadata?.username ||
          (user.email ? user.email.split("@")[0] : "developer"),
        bio:
          user.user_metadata?.bio ||
          "Building consistent coding habits across GitHub, LeetCode, and Codeforces.",
        visibility: user.user_metadata?.visibility || "public",
        createdAt: dbProfile?.created_at || user.created_at,
        emailConfirmed: Boolean(user.email_confirmed_at),
      }
    : null;

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        loading,
        isAuthenticated: Boolean(session?.user),
        isPasswordRecovery,
        signUp,
        signIn,
        signInWithGoogle,
        signOut,
        resendVerificationEmail,
        resetPasswordForEmail,
        updatePassword,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
