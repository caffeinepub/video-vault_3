import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Video {
    id: bigint;
    title: string;
    created_at: Timestamp;
    is_favorite: boolean;
    video_url: string;
    thumbnail_url: string;
}
export type Timestamp = bigint;
export interface AddVideoResult {
    success: boolean;
}
export interface HttpRequest {
    url: string;
    method: string;
    body: Uint8Array;
    headers: Array<[string, string]>;
}
export interface HttpResponse {
    body: Uint8Array;
    headers: Array<[string, string]>;
    upgrade?: boolean;
    status_code: number;
}
export interface backendInterface {
    add_video(title: string, video_url: string, thumbnail_url_opt: string | null): Promise<AddVideoResult>;
    delete_video(id: bigint): Promise<boolean>;
    get_all_videos(): Promise<Array<Video>>;
    http_request(request: HttpRequest): Promise<HttpResponse>;
    http_request_update(request: HttpRequest): Promise<HttpResponse>;
    toggle_favorite(id: bigint): Promise<boolean>;
}
