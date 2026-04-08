import Common "common";

module {
  public type Timestamp = Common.Timestamp;

  public type Video = {
    id : Nat;
    title : Text;
    video_url : Text;
    thumbnail_url : Text;
    created_at : Timestamp;
    is_favorite : Bool;
  };

  public type AddVideoResult = { success : Bool };
};
