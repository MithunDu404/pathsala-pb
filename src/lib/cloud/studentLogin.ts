/**
 * Students sign in with a username; their Neon Auth account has this hidden email. `.invalid` is a reserved domain
 * that can never receive mail, and Neon Auth never sends any to students (no email verification).
 */
export const STUDENT_EMAIL_DOMAIN = 'students.pathshala.invalid';

export function loginEmail(name: string): string {
  const n = name.trim().toLowerCase();
  return n.includes('@') ? n : `${n}@${STUDENT_EMAIL_DOMAIN}`;
}
