import { Column, Entity, Index, OneToMany } from "typeorm";
import { Account } from "./Account";
import { Session } from "./Session";

@Index("auth_user_email_key", ["email"], { unique: true })
@Index("auth_user_pkey", ["id"], { unique: true })
@Entity("auth_user", { schema: "public" })
export class AuthUser {
  @Column("text", { primary: true, name: "id" })
  id!: string;

  @Column("text", { name: "name" })
  name!: string;

  @Column("text", { name: "email", unique: true })
  email!: string;

  @Column("boolean", { name: "emailVerified" })
  emailVerified!: boolean;

  @Column("text", { name: "image", nullable: true })
  image!: string | null;

  @Column("timestamp with time zone", {
    name: "createdAt",
    default: () => "CURRENT_TIMESTAMP",
  })
  createdAt!: Date;

  @Column("timestamp with time zone", {
    name: "updatedAt",
    default: () => "CURRENT_TIMESTAMP",
  })
  updatedAt!: Date;

  @OneToMany(() => Account, (account) => account.user)
  accounts!: Account[];

  @OneToMany(() => Session, (session) => session.user)
  sessions!: Session[];
}
