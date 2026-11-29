/** Frontend-only validators shared by the demo forms. */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^[6-9]\d{9}$/;
export const PIN_RE = /^[1-9]\d{5}$/;

export const isEmail = (v: string) => EMAIL_RE.test(v.trim());
export const isPhone = (v: string) => PHONE_RE.test(v.replace(/[\s-]/g, "").replace(/^(\+91|0)/, ""));
export const isPin = (v: string) => PIN_RE.test(v.trim());
