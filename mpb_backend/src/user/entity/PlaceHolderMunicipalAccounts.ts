import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { AccountLinks } from "./AccountLinks";

@Index("place_holder_municipal_accounts_pkey", ["municipalAccountId"], {
  unique: true,
})
@Entity("place_holder_municipal_accounts", { schema: "public" })
export class PlaceHolderMunicipalAccounts {
  @PrimaryGeneratedColumn({ type: "integer", name: "municipal_account_id" })
  municipalAccountId!: number;

  @Column("text", { name: "home_address", nullable: true })
  homeAddress!: string | null;

  @OneToMany(
    () => AccountLinks,
    (accountLinks) => accountLinks.municipalAccount
  )
  accountLinks!: AccountLinks[];
}
