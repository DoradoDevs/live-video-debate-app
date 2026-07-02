export const COLLECTIONS = {
  USERS: 'users',
  DEBATES: 'debates',
  VOTES: 'votes',
} as const;

export const DEBATE_STATUS = {
  SCHEDULED: 'scheduled',
  LIVE: 'live',
  COMPLETED: 'completed',
} as const;

export const VOTE_SIDE = {
  A: 'A',
  B: 'B',
} as const;

export const LIMITS = {
  TOPIC_MIN_LENGTH: 5,
  TOPIC_MAX_LENGTH: 200,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 20,
  PASSWORD_MIN_LENGTH: 8,
  DEBATES_PAGE_SIZE: 50,
} as const;
