import {
  Column,
  Entity,
  Index,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Permissions } from "./Permissions";
import { Users } from "./Users";

@Index("roles_name_key", ["name"], { unique: true })
@Index("roles_pkey", ["roleId"], { unique: true })
@Entity("roles", { schema: "public" })
export class Roles {
  @PrimaryGeneratedColumn({ type: "integer", name: "role_id" })
  roleId!: number;

  @Column("character varying", { name: "name", unique: true, length: 50 })
  name!: string;

  @Column("text", { name: "description", nullable: true })
  description!: string | null;

  @Column("timestamp with time zone", {
    name: "created_at",
    nullable: true,
    default: () => "now()",
  })
  createdAt!: Date | null;

  @ManyToMany(() => Permissions, (permissions) => permissions.roles)
  permissions!: Permissions[];

  @ManyToMany(() => Users, (users) => users.roles)
  @JoinTable({
    name: "user_roles",
    joinColumns: [{ name: "role_id", referencedColumnName: "roleId" }],
    inverseJoinColumns: [
      { name: "south_african_id", referencedColumnName: "southAfricanId" },
    ],
    schema: "public",
  })
  users!: Users[];
}
