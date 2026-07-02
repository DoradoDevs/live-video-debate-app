import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import { User, UpdateUserInput } from '../../types/user';
import { Debate, CreateDebateInput, UpdateDebateInput } from '../../types/debate';
import { Vote, CastVoteInput } from '../../types/vote';

// ─── Users ──────────────────────────────────────────────

const usersCollection = () => firestore().collection('users');

export const userService = {
  async getUser(userId: string): Promise<User | null> {
    const doc = await usersCollection().doc(userId).get();
    if (!doc.exists()) return null;
    return { id: doc.id, ...doc.data() } as User;
  },

  async updateUser(userId: string, data: UpdateUserInput): Promise<void> {
    await usersCollection().doc(userId).update(data);
  },

  onUserSnapshot(
    userId: string,
    callback: (user: User | null) => void,
  ): () => void {
    return usersCollection()
      .doc(userId)
      .onSnapshot((doc) => {
        if (!doc.exists()) {
          callback(null);
          return;
        }
        callback({ id: doc.id, ...doc.data() } as User);
      });
  },
};

// ─── Debates ────────────────────────────────────────────

const debatesCollection = () => firestore().collection('debates');

export const debateService = {
  async createDebate(input: CreateDebateInput): Promise<Debate> {
    const now = firestore.Timestamp.now();

    const debateData = {
      topic: input.topic,
      creatorId: input.sideAUserId,
      sideAUserId: input.sideAUserId,
      sideBUserId: null,
      status: 'scheduled' as const,
      votesSideA: 0,
      votesSideB: 0,
      createdAt: now,
      startedAt: null,
      endedAt: null,
    };

    const docRef = await debatesCollection().add(debateData);
    return { id: docRef.id, ...debateData };
  },

  async getDebate(debateId: string): Promise<Debate | null> {
    const doc = await debatesCollection().doc(debateId).get();
    if (!doc.exists()) return null;
    return { id: doc.id, ...doc.data() } as Debate;
  },

  async updateDebate(
    debateId: string,
    data: UpdateDebateInput,
  ): Promise<void> {
    await debatesCollection().doc(debateId).update(data);
  },

  async deleteDebate(debateId: string): Promise<void> {
    await debatesCollection().doc(debateId).delete();
  },

  async listDebates(
    status?: Debate['status'],
  ): Promise<Debate[]> {
    let query: FirebaseFirestoreTypes.Query = debatesCollection()
      .orderBy('createdAt', 'desc');

    if (status) {
      query = query.where('status', '==', status);
    }

    const snapshot = await query.limit(50).get();
    return snapshot.docs.map(
      (doc) => ({ id: doc.id, ...doc.data() }) as Debate,
    );
  },

  onDebateSnapshot(
    debateId: string,
    callback: (debate: Debate | null) => void,
  ): () => void {
    return debatesCollection()
      .doc(debateId)
      .onSnapshot((doc) => {
        if (!doc.exists()) {
          callback(null);
          return;
        }
        callback({ id: doc.id, ...doc.data() } as Debate);
      });
  },

  onDebatesSnapshot(
    status: Debate['status'] | null,
    callback: (debates: Debate[]) => void,
  ): () => void {
    let query: FirebaseFirestoreTypes.Query = debatesCollection()
      .orderBy('createdAt', 'desc');

    if (status) {
      query = query.where('status', '==', status);
    }

    return query.limit(50).onSnapshot((snapshot) => {
      const debates = snapshot.docs.map(
        (doc) => ({ id: doc.id, ...doc.data() }) as Debate,
      );
      callback(debates);
    });
  },

  async joinAsSideB(debateId: string, userId: string): Promise<void> {
    await debatesCollection().doc(debateId).update({
      sideBUserId: userId,
    });
  },

  async startDebate(debateId: string): Promise<void> {
    await debatesCollection().doc(debateId).update({
      status: 'live',
      startedAt: firestore.Timestamp.now(),
    });
  },

  async endDebate(debateId: string): Promise<void> {
    await debatesCollection().doc(debateId).update({
      status: 'completed',
      endedAt: firestore.Timestamp.now(),
    });
  },
};

// ─── Votes ──────────────────────────────────────────────

export const voteService = {
  async castVote(input: CastVoteInput): Promise<void> {
    const { debateId, userId, votedFor } = input;
    const voteRef = firestore()
      .collection('debates')
      .doc(debateId)
      .collection('votes')
      .doc(userId); // Using userId as doc ID prevents duplicate votes

    const debateRef = debatesCollection().doc(debateId);

    await firestore().runTransaction(async (transaction) => {
      const existingVote = await transaction.get(voteRef);
      if (existingVote.exists()) {
        throw new Error('You have already voted in this debate.');
      }

      const voteData: Omit<Vote, 'id'> = {
        debateId,
        userId,
        votedFor,
        createdAt: firestore.Timestamp.now(),
      };

      transaction.set(voteRef, voteData);

      const incrementField =
        votedFor === 'A' ? 'votesSideA' : 'votesSideB';
      transaction.update(debateRef, {
        [incrementField]: firestore.FieldValue.increment(1),
      });
    });
  },

  async getUserVote(
    debateId: string,
    userId: string,
  ): Promise<Vote | null> {
    const doc = await firestore()
      .collection('debates')
      .doc(debateId)
      .collection('votes')
      .doc(userId)
      .get();

    if (!doc.exists()) return null;
    return { id: doc.id, ...doc.data() } as Vote;
  },

  onVotesSnapshot(
    debateId: string,
    callback: (votes: { sideA: number; sideB: number }) => void,
  ): () => void {
    return debatesCollection()
      .doc(debateId)
      .onSnapshot((doc) => {
        if (!doc.exists()) return;
        const data = doc.data();
        callback({
          sideA: (data?.votesSideA as number) ?? 0,
          sideB: (data?.votesSideB as number) ?? 0,
        });
      });
  },
};
