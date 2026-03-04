import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";
import { AuthUser } from "./AuthUser";

@Index("session_pkey", ["id"], { unique: true })
@Index("session_token_key", ["token"], { unique: true })
@Index("session_userId_idx", ["userId"], {})
@Entity("session", { schema: "public" })
export class Session {
  @Column("text", { primary: true, name: "id" })
  id!: string;

  @Column("timestamp with time zone", { name: "expiresAt" })
  expiresAt!: Date;

  @Column("text", { name: "token", unique: true })
  token!: string;

  @Column("timestamp with time zone", {
    name: "createdAt",
    default: () => "CURRENT_TIMESTAMP",
  })
  createdAt!: Date;

  @Column("timestamp with time zone", { name: "updatedAt" })
  updatedAt!: Date;

  @Column("text", { name: "ipAddress", nullable: true })
  ipAddress!: string | null;

  @Column("text", { name: "userAgent", nullable: true })
  userAgent!: string | null;

  @Column("text", { name: "userId" })
  userId!: string;

  @ManyToOne(() => AuthUser, (authUser) => authUser.sessions, {
    onDelete: "CASCADE",
  })
  @JoinColumn([{ name: "userId", referencedColumnName: "id" }])
  user!: AuthUser;
}
