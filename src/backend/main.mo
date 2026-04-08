import List "mo:core/List";
import Types "types/video";
import VideoApiMixin "mixins/video-api";

actor video_vault {
  let videos = List.empty<Types.Video>();
  let counter = List.singleton<Nat>(1);

  include VideoApiMixin(videos, counter);
};
