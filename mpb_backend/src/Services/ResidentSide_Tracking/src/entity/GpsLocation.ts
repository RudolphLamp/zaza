import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from "typeorm"
import { Fault } from "./Faults"

@Entity("gps_location")
export class GpsLocation {
    @PrimaryGeneratedColumn({ name: "gps_id" })
    gpsId: number

    @Column({ type: "decimal", precision: 9, scale: 6 })
    latitude: number

    @Column({ type: "decimal", precision: 9, scale: 6 })
    longitude: number

    @CreateDateColumn({ type: "timestamptz", name: "captured_at" })
    capturedAt: Date

    @OneToMany(() => Fault, fault => fault.location)
    faults: Fault[]
}