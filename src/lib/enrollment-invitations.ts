import "server-only";

export function enrollmentInvitationConfig() {
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.WHALE_INVITE_FROM?.trim();
  const appUrl = process.env.WHALE_PORTAL_URL?.trim();
  if (!supabaseSecret || !resendKey || !from || !appUrl) return null;

  try {
    const url = new URL(appUrl);
    if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    return { supabaseSecret, resendKey, from, origin: url.origin };
  } catch {
    return null;
  }
}
