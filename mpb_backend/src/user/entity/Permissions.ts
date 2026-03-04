import {
  Column,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Roles } from "./Roles";

@Index("permissions_pkey", ["permissionId"], { unique: true })
@Index("permissions_permission_name_key", ["permissionName"], { unique: true })
@Entity("permissions", { schema: "public" })
export class Permissions {
  @PrimaryGeneratedColumn({ type: "integer", name: "permission_id" })
  permissionId!: number;

  @Column("character varying", {
    name: "permission_name",
    unique: true,
    length: 100,
  })
  permissionName!: string;

  @Column("text", { name: "description", nullable: true })
  description!: string | null;

  @Column("timestamp with time zone", {
    name: "created_at",
    nullable: true,
    default: () => "now()",
  })
  createdAt!: Date | null;

  @ManyToMany(() => Roles, (roles) => roles.permissions)
  @JoinTable({
    name: "role_permissions",
    joinColumns: [
      { name: "permission_id", referencedColumnName: "permissionId" },
    ],
    inverseJoinColumns: [{ name: "role_id", referencedColumnName: "roleId" }],
    schema: "public",
  })
  roles!: Roles[];
}
