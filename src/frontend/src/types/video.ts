export interface Video {
  id: bigint;
  title: string;
  video_url: string;
  thumbnail_url: string;
  created_at: bigint;
  is_favorite: boolean;
}

export interface AddVideoResult {
  success: boolean;
}

export interface UploadFormData {
  title: string;
  video_url: string;
  thumbnail_url?: string;
}
