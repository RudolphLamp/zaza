import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Users } from "./Users";

@Index("audit_logs_pkey", ["auditId"], { unique: true })
@Entity("audit_logs", { schema: "public" })
export class AuditLogs {
  @PrimaryGeneratedColumn({ type: "integer", name: "audit_id" })
  auditId!: number;

  @Column("character varying", { name: "action", length: 100 })
  action!: string;

  @Column("jsonb", { name: "details", nullable: true })
  details!: object | null;

  @Column("timestamp with time zone", {
    name: "created_at",
    nullable: true,
    default: () => "now()",
  })
  createdAt!: Date | null;

  @ManyToOne(() => Users, (users) => users.auditLogs, { onDelete: "SET NULL" })
  @JoinColumn([
    { name: "south_african_id", referencedColumnName: "southAfricanId" },
  ])
  southAfrican!: Users;
}
