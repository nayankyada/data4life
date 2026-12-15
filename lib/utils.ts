import {clsx, type ClassValue} from "clsx";
import {twMerge} from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const getVideoToPlayUrl = (playbackId: string) =>
  `https://stream.mux.com/${playbackId}.m3u8`;

export const getPosterUrl = (playbackId: string) =>
  `https://image.mux.com/${playbackId}/thumbnail.jpg`;

export const getTitleCase = (name: string) => {
  const titleTemp = name.replace(/([A-Z])/g, " $1");
  return titleTemp.charAt(0).toUpperCase() + titleTemp.slice(1);
};
