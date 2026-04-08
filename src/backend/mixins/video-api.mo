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

  public func delete_video(id : Nat) : async Bool {
    VideoLib.deleteVideo(videos, id);
  };

  public func toggle_favorite(id : Nat) : async Bool {
    switch (VideoLib.toggleFavorite(videos, id)) {
      case null false;
      case (?newState) newState;
    };
  };

  public query func http_request(request : CommonTypes.HttpRequest) : async CommonTypes.HttpResponse {
    VideoLib.handleGetRequest(request, videos);
  };

  public func http_request_update(request : CommonTypes.HttpRequest) : async CommonTypes.HttpResponse {
    let jsonHeaders : [(Text, Text)] = [
      ("Access-Control-Allow-Origin", "*"),
      ("Access-Control-Allow-Methods", "GET,POST,DELETE,PATCH"),
      ("Access-Control-Allow-Headers", "Content-Type"),
      ("Content-Type", "application/json"),
    ];
    if (request.method == "POST" and request.url == "/upload") {
      return VideoLib.handleUpload(videos, counter, request.body, Time.now());
    } else if (request.method == "POST" and request.url == "/delete") {
      switch (VideoLib.parseIdBody(request.body)) {
        case null ({
          status_code = 400;
          headers = jsonHeaders;
          body = "{\"success\":false,\"error\":\"Missing id\"}".encodeUtf8();
          upgrade = null;
        });
        case (?id) {
          let ok = VideoLib.deleteVideo(videos, id);
          let respBody = if (ok) "{\"success\":true}" else "{\"success\":false,\"error\":\"Not found\"}";
          {
            status_code = if (ok) 200 else 404;
            headers = jsonHeaders;
            body = respBody.encodeUtf8();
            upgrade = null;
          };
        };
      };
    } else if (request.method == "POST" and request.url == "/toggle-favorite") {
      switch (VideoLib.parseIdBody(request.body)) {
        case null ({
          status_code = 400;
          headers = jsonHeaders;
          body = "{\"success\":false,\"error\":\"Missing id\"}".encodeUtf8();
          upgrade = null;
        });
        case (?id) {
          switch (VideoLib.toggleFavorite(videos, id)) {
            case null ({
              status_code = 404;
              headers = jsonHeaders;
              body = "{\"success\":false,\"error\":\"Not found\"}".encodeUtf8();
              upgrade = null;
            });
            case (?newState) {
              let stateStr = if (newState) "true" else "false";
              {
                status_code = 200;
                headers = jsonHeaders;
                body = ("{\"success\":true,\"is_favorite\":" # stateStr # "}").encodeUtf8();
                upgrade = null;
              };
            };
          };
        };
      };
    } else {
      {
        status_code = 405;
        headers = jsonHeaders;
        body = "{\"error\":\"Method not allowed\"}".encodeUtf8();
        upgrade = null;
      };
    };
  };
};
