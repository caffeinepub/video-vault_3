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
  is_favorite?: boolean;
}

function buildUrl(path: string): string {
  return import.meta.env.DEV
    ? `${BASE_URL}${path}?canisterId=${CANISTER_ID}`
    : `${BASE_URL}${path}`;
}

export async function getVideos(): Promise<Video[]> {
  const response = await fetch(buildUrl("/videos"), {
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
    is_favorite: v.is_favorite ?? false,
  }));
}

export async function addVideo(data: UploadFormData): Promise<AddVideoResult> {
  const response = await fetch(buildUrl("/upload"), {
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

export async function deleteVideo(id: bigint): Promise<boolean> {
  try {
    const response = await fetch(buildUrl("/delete"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: Number(id) }),
    });
    if (!response.ok) return false;
    const result = (await response.json()) as { success: boolean };
    return result.success ?? false;
  } catch {
    return false;
  }
}

export async function toggleFavorite(id: bigint): Promise<boolean> {
  try {
    const response = await fetch(buildUrl("/toggle-favorite"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: Number(id) }),
    });
    if (!response.ok) return false;
    const result = (await response.json()) as { is_favorite: boolean };
    return result.is_favorite ?? false;
  } catch {
    return false;
  }
}
