import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Users } from "./Users";

@Index("auth_otps_pkey", ["authId"], { unique: true })
@Entity("auth_otps", { schema: "public" })
export class AuthOtps {
  @PrimaryGeneratedColumn({ type: "integer", name: "auth_id" })
  authId!: number;

  @Column("text", { name: "otp_hash" })
  otpHash!: string;

  @Column("character varying", { name: "purpose", length: 50 })
  purpose!: string;

  @Column("timestamp with time zone", { name: "expires_at" })
  expiresAt!: Date;

  @Column("boolean", {
    name: "is_used",
    nullable: true,
    default: () => "false",
  })
  isUsed!: boolean | null;

  @Column("timestamp with time zone", {
    name: "created_at",
    nullable: true,
    default: () => "now()",
  })
  createdAt!: Date | null;

  @ManyToOne(() => Users, (users) => users.authOtps, { onDelete: "CASCADE" })
  @JoinColumn([
    { name: "south_african_id", referencedColumnName: "southAfricanId" },
  ])
  southAfrican!: Users;
}
