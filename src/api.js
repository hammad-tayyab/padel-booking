/**
 * src/api.js
 * ──────────────────────────────────────────────────────────────
 * The ONLY file that communicates with Supabase.
 * All components import from here and never call supabase directly.
 * ──────────────────────────────────────────────────────────────
 */

import { createClient } from "@supabase/supabase-js";

// ── Supabase client ─────────────────────────────────────────────────────────
const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnon) {
  throw new Error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. " +
    "Copy .env.example to .env and fill in your project values."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnon);

// ─── Helper: throw a clean Error from a Supabase error object ───────────────
function raise(supabaseError, fallback = "An unexpected error occurred.") {
  throw new Error(supabaseError?.message || fallback);
}

// ════════════════════════════════════════════════════════════════════════════
// AUTH
// ════════════════════════════════════════════════════════════════════════════

/**
 * Sign up a new user.
 * @param {string} email
 * @param {string} password
 * @param {string} fullName  Stored in user_metadata and copied to profiles by trigger.
 * @returns {{ user, session }}
 */
export async function signUp(email, password, fullName) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) raise(error);
  return data;
}

/**
 * Sign in with email + password.
 * @returns {{ user, session }}
 */
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) raise(error);
  return data;
}

/** Sign out the current user. */
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) raise(error);
}

/**
 * Get the current session (null if not logged in).
 * @returns {Promise<import("@supabase/supabase-js").Session | null>}
 */
export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) raise(error);
  return data.session;
}

/**
 * Subscribe to auth state changes.
 * @param {(session: import("@supabase/supabase-js").Session | null) => void} callback
 * @returns {{ unsubscribe: () => void }}
 */
export function onAuthChange(callback) {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return subscription;
}

// ════════════════════════════════════════════════════════════════════════════
// COURTS
// ════════════════════════════════════════════════════════════════════════════

/**
 * Fetch all courts ordered by id.
 * @returns {Promise<Array<{ id: number, name: string }>>}
 */
export async function getCourts() {
  const { data, error } = await supabase
    .from("courts")
    .select("id, name")
    .order("id");
  if (error) raise(error);
  return data ?? [];
}

// ════════════════════════════════════════════════════════════════════════════
// BOOKINGS
// ════════════════════════════════════════════════════════════════════════════

/**
 * Call the taken_slots RPC to get booked slots for a court on a given day.
 * @param {number} courtId
 * @param {string} day  Date string in YYYY-MM-DD format (Karachi local).
 * @returns {Promise<Array<{ start_time: string, end_time: string }>>}
 */
export async function getTakenSlots(courtId, day) {
  const { data, error } = await supabase.rpc("taken_slots", {
    p_court: courtId,
    p_day:   day,
  });
  if (error) raise(error);
  return data ?? [];
}

/**
 * Fetch all bookings belonging to the current user,
 * including court name via join.
 * @returns {Promise<Array<object>>}
 */
export async function getMyBookings() {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, court_id, start_time, end_time, created_at, courts(name)")
    .order("start_time", { ascending: true });
  if (error) raise(error);
  return data ?? [];
}

/**
 * Create a new booking.
 * @param {{ courtId: number, startTime: string, endTime: string }} opts
 * @returns {Promise<object>}  The created booking row.
 */
export async function createBooking({ courtId, startTime, endTime }) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data, error } = await supabase
    .from("bookings")
    .insert({
      user_id:    user.id,
      court_id:   courtId,
      start_time: startTime,
      end_time:   endTime,
    })
    .select()
    .single();

  if (error) {
    // Exclusion constraint fires a 23P01 code (PostgreSQL exclusion violation)
    if (error.code === "23P01" || error.message?.toLowerCase().includes("conflict")) {
      throw new Error("Slot just got taken! Please choose another time.");
    }
    raise(error);
  }
  return data;
}

/**
 * Update an existing booking's court/time.
 * @param {string} bookingId  UUID of the booking to update.
 * @param {{ courtId: number, startTime: string, endTime: string }} opts
 * @returns {Promise<object>}  The updated booking row.
 */
export async function updateBooking(bookingId, { courtId, startTime, endTime }) {
  const { data, error } = await supabase
    .from("bookings")
    .update({
      court_id:   courtId,
      start_time: startTime,
      end_time:   endTime,
    })
    .eq("id", bookingId)
    .select()
    .single();

  if (error) {
    if (error.code === "23P01" || error.message?.toLowerCase().includes("conflict")) {
      throw new Error("Slot just got taken! Please choose another time.");
    }
    raise(error);
  }
  return data;
}

/**
 * Cancel (delete) a booking by id.
 * @param {string} bookingId  UUID of the booking to cancel.
 */
export async function cancelBooking(bookingId) {
  const { error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", bookingId);
  if (error) raise(error);
}

// ════════════════════════════════════════════════════════════════════════════
// AI ASSISTANT
// ════════════════════════════════════════════════════════════════════════════

/**
 * Call the ai-book Edge Function with a natural-language prompt.
 * Returns a suggested { court_id, court_name, start_time, end_time }.
 * Never auto-books — the caller must invoke createBooking separately.
 * @param {string} prompt  Max 300 characters.
 * @returns {Promise<{ court_id: number, court_name: string, start_time: string, end_time: string }>}
 */
export async function aiBook(prompt) {
  const session = await getSession();
  if (!session) throw new Error("You must be logged in to use the AI assistant.");

  const res = await fetch(`${supabaseUrl}/functions/v1/ai-book`, {
    method:  "POST",
    headers: {
      "Content-Type":  "application/json",
      "Authorization": `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ prompt }),
  });

  const json = await res.json();

  if (!res.ok) {
    throw new Error(json?.error || "AI assistant returned an error.");
  }
  if (json?.error) {
    throw new Error(json.error);
  }
  return json;
}
