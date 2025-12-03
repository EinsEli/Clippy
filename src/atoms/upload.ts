import { ClipWithGame } from "@/types/clips";
import { atom } from "jotai";

export const isUploadingAtom = atom<boolean>(false);
export const selectedFileAtom = atom<File>();
export const uploadResultAtom = atom<ClipWithGame>();
