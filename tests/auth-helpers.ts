export function signInAsAdmin() {
  localStorage.setItem(
    'zero2-crm:crm-session',
    JSON.stringify({ userId: 'u-leo', email: 'leo.ng@zero2.hk' }),
  )
}
