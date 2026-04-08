import List "mo:core/List";
import NewTypes "types/video";

module {
  // Old Video type — copied from .old/src/backend/types/video.mo
  type OldTimestamp = Int;
  type OldVideo = {
    id : Nat;
    title : Text;
    video_url : Text;
    thumbnail_url : Text;
    created_at : OldTimestamp;
  };

  type OldActor = {
    videos : List.List<OldVideo>;
    counter : List.List<Nat>;
  };

  type NewActor = {
    videos : List.List<NewTypes.Video>;
    counter : List.List<Nat>;
  };

  public func run(old : OldActor) : NewActor {
    let videos = old.videos.map<OldVideo, NewTypes.Video>(
      func(v) { { v with is_favorite = false } }
    );
    { videos; counter = old.counter };
  };
};
