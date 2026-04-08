import type { backendInterface } from "../backend";

export const mockBackend: backendInterface = {
  add_video: async (_title: string, _video_url: string, _thumbnail_url_opt: string | null) => ({
    success: true,
  }),
  delete_video: async (_id: bigint) => true,
  toggle_favorite: async (_id: bigint) => false,
  get_all_videos: async () => [
    {
      id: BigInt(2),
      title: "Summer Vacation Highlights 2024",
      video_url: "https://www.w3schools.com/html/mov_bbb.mp4",
      thumbnail_url: "https://via.placeholder.com/320x180/1A1A2E/6366F1?text=Summer+Vacation",
      created_at: BigInt(Date.now() - 86400000) * BigInt(1000000),
      is_favorite: false,
    },
    {
      id: BigInt(1),
      title: "Morning Run — Central Park",
      video_url: "https://www.w3schools.com/html/movie.mp4",
      thumbnail_url: "https://via.placeholder.com/320x180/1A1A2E/8B5CF6?text=Morning+Run",
      created_at: BigInt(Date.now() - 172800000) * BigInt(1000000),
      is_favorite: true,
    },
  ],
  http_request: async (_request) => ({
    body: new Uint8Array(),
    headers: [],
    status_code: 200,
  }),
  http_request_update: async (_request) => ({
    body: new Uint8Array(),
    headers: [],
    status_code: 200,
  }),
};
