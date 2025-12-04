import { atom } from "jotai";

export type AuthenticationStep = "sign-in";

export const authProvidersAtom = atom<string[]>([]);
