export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type MainTabParamList = {
  Debates: undefined;
  Profile: undefined;
};

export type DebateStackParamList = {
  DebateList: undefined;
  DebateDetail: { debateId: string };
  CreateDebate: undefined;
  LiveDebate: { debateId: string };
};
