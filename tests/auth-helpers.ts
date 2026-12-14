export function signInAsAdmin() {
  localStorage.setItem(
    'zero2-crm:crm-session',
    JSON.stringify({ userId: 'u-elsa', email: 'elsa@zero2.hk' }),
  )
}
