import type { AddVideoResult, UploadFormData, Video } from "../types/video";

const CANISTER_ID =
  (window as unknown as { CANISTER_ID_VIDEO_VAULT?: string })
    .CANISTER_ID_VIDEO_VAULT ??
  import.meta.env.VITE_CANISTER_ID_VIDEO_VAULT ??
  "";

const BASE_URL = import.meta.env.DEV
  ? "http://localhost:4943"
  : `https://${CANISTER_ID}.icp0.io`;

interface RawVideo {
  id: number | string;
  title: string;
  video_url: string;
  thumbnail_url: string;
  created_at: number | string;
}

export async function getVideos(): Promise<Video[]> {
  const url = import.meta.env.DEV
    ? `${BASE_URL}/videos?canisterId=${CANISTER_ID}`
    : `${BASE_URL}/videos`;

  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch videos: ${response.status}`);
  }

  const data: RawVideo[] = await response.json();
  return data.map((v) => ({
    id: BigInt(v.id),
    title: v.title,
    video_url: v.video_url,
    thumbnail_url: v.thumbnail_url,
    created_at: BigInt(v.created_at),
  }));
}

export async function addVideo(data: UploadFormData): Promise<AddVideoResult> {
  const url = import.meta.env.DEV
    ? `${BASE_URL}/upload?canisterId=${CANISTER_ID}`
    : `${BASE_URL}/upload`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: data.title,
      video_url: data.video_url,
      thumbnail_url: data.thumbnail_url ?? null,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Upload failed: ${response.status}`);
  }

  const result = (await response.json()) as { success: boolean };
  return { success: result.success };
}
