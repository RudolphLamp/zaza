import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from "typeorm"
import { Fault } from "./Faults"

@Entity("gps_location")
export class GpsLocation {
    @PrimaryGeneratedColumn({ name: "gps_id" })
    gpsId: number

    @Column({ type: "decimal", precision: 9, scale: 6, nullable: true })
    latitude: number

    @Column({ type: "decimal", precision: 9, scale: 6, nullable: true })
    longitude: number

    @CreateDateColumn({ type: "timestamptz", name: "captured_at" })
    capturedAt: Date

    @Column({ length: 300, nullable: true })
    address: string

    @OneToMany(() => Fault, fault => fault.location)
    faults: Fault[]
}
