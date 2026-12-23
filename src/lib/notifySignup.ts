/** Admin inbox for new self-signup alerts. */
export const SIGNUP_NOTIFY_EMAIL = 'fayelamhk@gmail.com'

const ADMIN_USERS_URL = 'https://dashboard.rabbitjuicy.com/admin/users'

/**
 * Web3Forms access key (safe to expose in the browser — it only aliases the inbox).
 * Set in `.env` as VITE_WEB3FORMS_ACCESS_KEY, then rebuild.
 * Create a key: https://web3forms.com → continue with fayelamhk@gmail.com
 */
const WEB3FORMS_ACCESS_KEY = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined)?.trim()

/**
 * Notify the admin when someone self-signs up.
 * Uses Web3Forms so the static SPA can email without a private API key.
 */
export async function notifyAdminOfSignup(input: {
  name: string
  email: string
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!WEB3FORMS_ACCESS_KEY) {
    return {
      ok: false,
      error: 'Missing VITE_WEB3FORMS_ACCESS_KEY — create a key at web3forms.com and rebuild.',
    }
  }

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `ZERO2 CRM: new signup — ${input.name}`,
        from_name: 'ZERO2 CRM',
        name: input.name,
        email: input.email,
        replyto: input.email,
        message: [
          `${input.name} (${input.email}) just signed up for ZERO2 CRM.`,
          'They are awaiting a role before they can use CRM data.',
          `Assign permissions: ${ADMIN_USERS_URL}`,
        ].join('\n'),
        to: SIGNUP_NOTIFY_EMAIL,
      }),
    })

    const payload = (await response.json().catch(() => null)) as
      | { success?: boolean; message?: string }
      | null

    if (!response.ok || payload?.success === false) {
      return {
        ok: false,
        error: payload?.message || `Notify failed (${response.status})`,
      }
    }

    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Notify request failed',
    }
  }
}
