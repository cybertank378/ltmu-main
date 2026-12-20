export interface BoardMemberRecord {
  readonly id: string;
  readonly profileId: string;
  readonly name: string;
  readonly position: string;
  readonly division: string;
  readonly photoUrl: string | null;
  readonly photoAlt: string | null;
  readonly bio: string | null;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly updatedAt: Date;
}

export interface UpsertBoardMemberData {
  readonly id?: string;
  readonly name: string;
  readonly position: string;
  readonly division: string;
  readonly photoUrl?: string | null;
  readonly photoAlt?: string | null;
  readonly bio?: string | null;
  readonly sortOrder: number;
  readonly isActive: boolean;
}

export interface BoardMemberRepository {
  listAll(): Promise<readonly BoardMemberRecord[]>;
  findById(id: string): Promise<BoardMemberRecord | null>;
  upsert(data: UpsertBoardMemberData): Promise<BoardMemberRecord>;
  deleteById(id: string): Promise<void>;
}
