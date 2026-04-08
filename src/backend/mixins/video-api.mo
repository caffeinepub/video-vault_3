import List "mo:core/List";
import Time "mo:core/Time";
import Types "../types/video";
import CommonTypes "../types/common";
import VideoLib "../lib/video";

mixin (videos : List.List<Types.Video>, counter : List.List<Nat>) {
  public func add_video(title : Text, video_url : Text, thumbnail_url_opt : ?Text) : async Types.AddVideoResult {
    let nextId = switch (counter.first()) { case (?id) id; case null 1 };
    let video = VideoLib.addVideo(videos, nextId, title, video_url, thumbnail_url_opt, Time.now());
    videos.add(video);
    if (counter.isEmpty()) {
      counter.add(nextId + 1);
    } else {
      counter.put(0, nextId + 1);
    };
    { success = true };
  };

  public query func get_all_videos() : async [Types.Video] {
    VideoLib.getAllVideos(videos);
  };

  public query func http_request(request : CommonTypes.HttpRequest) : async CommonTypes.HttpResponse {
    VideoLib.handleGetRequest(request, videos);
  };

  public func http_request_update(request : CommonTypes.HttpRequest) : async CommonTypes.HttpResponse {
    let jsonHeaders : [(Text, Text)] = [
      ("Access-Control-Allow-Origin", "*"),
      ("Access-Control-Allow-Methods", "GET,POST"),
      ("Access-Control-Allow-Headers", "Content-Type"),
      ("Content-Type", "application/json"),
    ];
    if (request.method == "POST" and request.url == "/upload") {
      VideoLib.handleUpload(videos, counter, request.body, Time.now());
    } else {
      { status_code = 405; headers = jsonHeaders; body = "{\"error\":\"Method not allowed\"}".encodeUtf8(); upgrade = null };
    };
  };
};
