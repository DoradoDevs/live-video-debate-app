export interface StreamUser {
  uid: number;
  isBroadcaster: boolean;
}

export interface StreamState {
  joined: boolean;
  remoteUsers: StreamUser[];
  audienceCount: number;
}
