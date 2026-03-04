import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PlaceHolderMunicipalAccounts } from "./PlaceHolderMunicipalAccounts";
import { Users } from "./Users";

@Index("account_links_pkey", ["id"], { unique: true })
@Entity("account_links", { schema: "public" })
export class AccountLinks {
  @PrimaryGeneratedColumn({ type: "integer", name: "id" })
  id!: number;

  @Column("boolean", {
    name: "is_active",
    nullable: true,
    default: () => "true",
  })
  isActive!: boolean | null;

  @Column("timestamp with time zone", {
    name: "created_at",
    nullable: true,
    default: () => "now()",
  })
  createdAt!: Date | null;

  @ManyToOne(
    () => PlaceHolderMunicipalAccounts,
    (placeHolderMunicipalAccounts) => placeHolderMunicipalAccounts.accountLinks,
    { onDelete: "CASCADE" }
  )
  @JoinColumn([
    {
      name: "municipal_account_id",
      referencedColumnName: "municipalAccountId",
    },
  ])
  municipalAccount!: PlaceHolderMunicipalAccounts;

  @ManyToOne(() => Users, (users) => users.accountLinks, {
    onDelete: "CASCADE",
  })
  @JoinColumn([
    { name: "south_african_id", referencedColumnName: "southAfricanId" },
  ])
  southAfrican!: Users;
}
