import List "mo:core/List";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Types "../types/video";
import CommonTypes "../types/common";

module {
  public let PLACEHOLDER_THUMBNAIL = "https://via.placeholder.com/320x180/1A1A2E/6366F1?text=No+Thumbnail";

  let corsHeaders : [(Text, Text)] = [
    ("Access-Control-Allow-Origin", "*"),
    ("Access-Control-Allow-Methods", "GET,POST,DELETE,PATCH"),
    ("Access-Control-Allow-Headers", "Content-Type"),
  ];

  public func addVideo(
    videos : List.List<Types.Video>,
    nextId : Nat,
    title : Text,
    video_url : Text,
    thumbnail_url_opt : ?Text,
    now : Int,
  ) : Types.Video {
    let thumbnail_url = switch (thumbnail_url_opt) {
      case (?url) if (url == "") PLACEHOLDER_THUMBNAIL else url;
      case null PLACEHOLDER_THUMBNAIL;
    };
    { id = nextId; title; video_url; thumbnail_url; created_at = now; is_favorite = false };
  };

  public func getAllVideos(videos : List.List<Types.Video>) : [Types.Video] {
    let all = videos.toArray();
    let sorted = all.sort(func(a, b) = Int.compare(b.created_at, a.created_at));
    if (sorted.size() <= 20) sorted else sorted.sliceToArray(0, 20);
  };

  // Delete a video by id; returns true if found and removed
  public func deleteVideo(videos : List.List<Types.Video>, id : Nat) : Bool {
    switch (videos.findIndex(func(v : Types.Video) : Bool { v.id == id })) {
      case null false;
      case (?_idx) {
        // Rebuild list without the target video
        let kept = videos.filter(func(v : Types.Video) : Bool { v.id != id });
        videos.clear();
        videos.append(kept);
        true;
      };
    };
  };

  // Toggle is_favorite for the given id; returns new favorite state or null if not found
  public func toggleFavorite(videos : List.List<Types.Video>, id : Nat) : ?Bool {
    switch (videos.findIndex(func(v : Types.Video) : Bool { v.id == id })) {
      case null null;
      case (?idx) {
        let video = videos.at(idx);
        let newFav = not video.is_favorite;
        videos.put(idx, { video with is_favorite = newFav });
        ?newFav;
      };
    };
  };

  public func videosToJson(vids : [Types.Video]) : Text {
    let parts = vids.map(func(v : Types.Video) : Text {
      let favStr = if (v.is_favorite) "true" else "false";
      "{\"id\":" # v.id.toText() #
      ",\"title\":\"" # escapeJson(v.title) # "\"" #
      ",\"video_url\":\"" # escapeJson(v.video_url) # "\"" #
      ",\"thumbnail_url\":\"" # escapeJson(v.thumbnail_url) # "\"" #
      ",\"created_at\":" # v.created_at.toText() #
      ",\"is_favorite\":" # favStr # "}"
    });
    "[" # parts.values().join(",") # "]";
  };

  public func handleGetRequest(
    request : CommonTypes.HttpRequest,
    videos : List.List<Types.Video>,
  ) : CommonTypes.HttpResponse {
    let jsonHeaders : [(Text, Text)] = [
      ("Access-Control-Allow-Origin", "*"),
      ("Access-Control-Allow-Methods", "GET,POST,DELETE,PATCH"),
      ("Access-Control-Allow-Headers", "Content-Type"),
      ("Content-Type", "application/json"),
    ];
    let htmlHeaders : [(Text, Text)] = [
      ("Access-Control-Allow-Origin", "*"),
      ("Access-Control-Allow-Methods", "GET,POST,DELETE,PATCH"),
      ("Access-Control-Allow-Headers", "Content-Type"),
      ("Content-Type", "text/html; charset=utf-8"),
    ];
    if (request.method == "POST" or request.method == "DELETE" or request.method == "PATCH") {
      // Upgrade mutation requests to update calls
      { status_code = 200; headers = corsHeaders; body = "".encodeUtf8(); upgrade = ?true };
    } else if (request.method == "GET" and request.url == "/videos") {
      let videoArray = getAllVideos(videos);
      let json = videosToJson(videoArray);
      { status_code = 200; headers = jsonHeaders; body = json.encodeUtf8(); upgrade = null };
    } else if (request.method == "GET" and (request.url == "/" or request.url == "")) {
      let html = "<!DOCTYPE html><html><head><title>Video Vault</title></head><body><div id=\"root\"></div></body></html>";
      { status_code = 200; headers = htmlHeaders; body = html.encodeUtf8(); upgrade = null };
    } else if (request.method == "OPTIONS") {
      { status_code = 204; headers = corsHeaders; body = "".encodeUtf8(); upgrade = null };
    } else {
      { status_code = 404; headers = jsonHeaders; body = "{\"error\":\"Not found\"}".encodeUtf8(); upgrade = null };
    };
  };

  public func handleUpload(
    videos : List.List<Types.Video>,
    counter : List.List<Nat>,
    body : Blob,
    now : Int,
  ) : CommonTypes.HttpResponse {
    let jsonHeaders : [(Text, Text)] = [
      ("Access-Control-Allow-Origin", "*"),
      ("Access-Control-Allow-Methods", "GET,POST,DELETE,PATCH"),
      ("Access-Control-Allow-Headers", "Content-Type"),
      ("Content-Type", "application/json"),
    ];
    switch (parseUploadBody(body)) {
      case null {
        { status_code = 400; headers = jsonHeaders; body = "{\"success\":false,\"error\":\"Invalid request body\"}".encodeUtf8(); upgrade = null };
      };
      case (?(title, video_url, thumbnail_url_opt)) {
        let nextId = switch (counter.first()) { case (?id) id; case null 1 };
        let video = addVideo(videos, nextId, title, video_url, thumbnail_url_opt, now);
        videos.add(video);
        if (counter.isEmpty()) {
          counter.add(nextId + 1);
        } else {
          counter.put(0, nextId + 1);
        };
        let responseJson = "{\"success\":true,\"id\":" # nextId.toText() # "}";
        { status_code = 200; headers = jsonHeaders; body = responseJson.encodeUtf8(); upgrade = null };
      };
    };
  };

  // Parse a JSON body of shape {"id": <number>} and return the Nat id
  public func parseIdBody(body : Blob) : ?Nat {
    switch (body.decodeUtf8()) {
      case null null;
      case (?text) {
        let searchTarget = "\"id\":";
        if (not text.contains(#text searchTarget)) return null;
        let parts = text.split(#text searchTarget);
        switch (parts.next()) {
          case null null;
          case (?_before) {
            switch (parts.next()) {
              case null null;
              case (?after) {
                // skip whitespace, collect digits
                let chars = after.toIter();
                var acc = "";
                var done = false;
                var started = false;
                while (not done) {
                  switch (chars.next()) {
                    case null { done := true };
                    case (?c) {
                      if (c >= '0' and c <= '9') {
                        acc := acc # Text.fromChar(c);
                        started := true;
                      } else if (started) {
                        done := true;
                      };
                    };
                  };
                };
                if (acc == "") null else Nat.fromText(acc);
              };
            };
          };
        };
      };
    };
  };

  public func parseUploadBody(body : Blob) : ?(Text, Text, ?Text) {
    switch (body.decodeUtf8()) {
      case null null;
      case (?text) {
        let title = extractJsonField(text, "title");
        let videoUrl = extractJsonField(text, "video_url");
        switch (title, videoUrl) {
          case (?t, ?v) ?(t, v, extractJsonField(text, "thumbnail_url"));
          case _ null;
        };
      };
    };
  };

  func escapeJson(s : Text) : Text {
    s.replace(#text "\\", "\\\\").replace(#text "\"", "\\\"").replace(#char '\n', "\\n").replace(#char '\r', "\\r").replace(#char '\t', "\\t");
  };

  func extractJsonField(json : Text, key : Text) : ?Text {
    let searchTarget = "\"" # key # "\":\"";
    if (not json.contains(#text searchTarget)) return null;
    let parts = json.split(#text searchTarget);
    switch (parts.next()) {
      case null null;
      case (?_before) {
        switch (parts.next()) {
          case null null;
          case (?after) {
            let chars = after.toIter();
            var acc = "";
            var done = false;
            var found = false;
            while (not done) {
              switch (chars.next()) {
                case null { done := true };
                case (?c) {
                  if (c == '\"') {
                    done := true;
                    found := true;
                  } else {
                    acc := acc # Text.fromChar(c);
                  };
                };
              };
            };
            if (found) ?acc else null;
          };
        };
      };
    };
  };
};
