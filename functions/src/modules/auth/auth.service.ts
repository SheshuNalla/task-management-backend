
import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";

import { env } from "../../config/env.js";
import { db } from "../../db/index.js";
import { profiles } from "../../db/schema.js";

import type { LoginInput, RegisterInput } from "./auth.schema.js";

const createAuthClient = () =>
  createClient(
    env.SUPABASE_URL,
    env.SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    },
  );

export const authService = {
  async register(input: RegisterInput) {
    const authClient = createAuthClient();

    const { data, error } = await authClient.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          name: input.name,
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user) {
      throw new Error("Registration failed");
    }

    const [profile] = await db
      .insert(profiles)
      .values({
        id: data.user.id,
        name: input.name,
        email: input.email,
        role: input.role,
      })
      .returning();

    if (!profile) {
      throw new Error("Profile creation failed");
    }

    return {
      user: profile,
      session: data.session,
      confirmationRequired: data.session === null,
    };
  },

  async login(input: LoginInput) {
    const authClient = createAuthClient();

    const { data, error } = await authClient.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user || !data.session) {
      throw new Error(
        "Login failed. Please verify your email if required.",
      );
    }

    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.id, data.user.id))
      .limit(1);

    if (!profile) {
      throw new Error("User profile not found");
    }

    return {
      user: profile,
      accessToken: data.session.access_token,
      refreshToken: data.session.refresh_token,
      expiresAt: data.session.expires_at,
    };
  },
  async logout(refreshToken: string, accessToken: string) {
  const authClient = createAuthClient();

  const { error: sessionError } = await authClient.auth.setSession({
    access_token: accessToken,
    refresh_token: refreshToken,
  });

  if (sessionError) {
    throw new Error("Unable to restore session for logout");
  }

  const { error } = await authClient.auth.signOut({
    scope: "local",
  });

  if (error) {
    throw new Error(error.message);
  }

  return { success: true };
},
};
