export interface UserProfile {
  _id: string;
  name: string;
  username: string;
  email?: string;
  photo?: string;
  cover?: string;
  followersCount?: number;
  followingCount?: number;
  bookmarksCount?: number;
  isFollowing?: boolean; 
}
