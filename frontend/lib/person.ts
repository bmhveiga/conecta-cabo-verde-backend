import type { PersonalProfile } from "./account";

/* The name and photo in the header. The sign-in token has neither, and asking the server for them while a page is
   built would delay every page, so the browser asks once and remembers the answer until the tab closes or signs out. */
export type Person = { email: string; name: string; photo: boolean };
const key = "konekta-person", changed = "konekta-person";
export type PersonChange = { person: Person; newPhoto: boolean };

export function sharePerson({ email, fullName, hasAvatar }: Pick<PersonalProfile, "email" | "fullName" | "hasAvatar">, newPhoto = false): Person {
  const person = { email, name: fullName.trim().split(/\s+/)[0], photo: hasAvatar };
  try { sessionStorage.setItem(key, JSON.stringify(person)); } catch { /* Storage may be blocked; the name is then loaded again. */ }
  window.dispatchEvent(new CustomEvent<PersonChange>(changed, { detail: { person, newPhoto } }));
  return person;
}
/** Only the signed-in person's own data: another account's answer is ignored. */
export function rememberedPerson(email: string): Person | undefined {
  try { const person = JSON.parse(sessionStorage.getItem(key) ?? "null") as Person | null; return person?.email === email ? person : undefined; } catch { return undefined; }
}
export function forgetPerson() { try { sessionStorage.removeItem(key); } catch { /* Nothing was stored. */ } }
export function onPersonChange(listener: (change: PersonChange) => void) {
  const handle = (event: Event) => listener((event as CustomEvent<PersonChange>).detail);
  window.addEventListener(changed, handle);
  return () => window.removeEventListener(changed, handle);
}
