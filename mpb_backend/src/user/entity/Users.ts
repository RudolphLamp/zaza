import { Column, Entity, Index, ManyToMany, OneToMany } from "typeorm";
import { AccountLinks } from "./AccountLinks";
import { AuditLogs } from "./AuditLogs";
import { AuthOtps } from "./AuthOtps";
import { Roles } from "./Roles";

@Index("users_email_key", ["email"], { unique: true })
@Index("users_pkey", ["southAfricanId"], { unique: true })
@Entity("users", { schema: "public" })
export class Users {
  @Column("character varying", {
    primary: true,
    name: "south_african_id",
    length: 13,
  })
  southAfricanId!: string;

  @Column("text", { name: "password_hash" })
  passwordHash!: string;

  @Column("character varying", { name: "first_name", length: 255 })
  firstName!: string;

  @Column("character varying", { name: "last_name", length: 255 })
  lastName!: string;

  @Column("character varying", { name: "email", unique: true, length: 255 })
  email!: string;

  @Column("text", { name: "home_address", nullable: true })
  homeAddress!: string | null;

  @Column("character varying", {
    name: "phone_number",
    nullable: true,
    length: 20,
  })
  phoneNumber!: string | null;

  @Column("text", { name: "refresh_token", nullable: true })
  refreshToken!: string | null;

  @Column("character varying", {
    name: "status",
    nullable: true,
    length: 50,
    default: () => "'active'",
  })
  status!: string | null;

  @Column("timestamp with time zone", {
    name: "created_at",
    nullable: true,
    default: () => "now()",
  })
  createdAt!: Date | null;

  @Column("timestamp with time zone", {
    name: "updated_at",
    nullable: true,
    default: () => "now()",
  })
  updatedAt!: Date | null;

  @OneToMany(() => AccountLinks, (accountLinks) => accountLinks.southAfrican)
  accountLinks!: AccountLinks[];

  @OneToMany(() => AuditLogs, (auditLogs) => auditLogs.southAfrican)
  auditLogs!: AuditLogs[];

  @OneToMany(() => AuthOtps, (authOtps) => authOtps.southAfrican)
  authOtps!: AuthOtps[];

  @ManyToMany(() => Roles, (roles) => roles.users)
  roles!: Roles[];
}
