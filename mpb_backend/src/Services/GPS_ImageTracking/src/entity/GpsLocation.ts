 import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from "typeorm"
import { Fault } from "./Faults"

@Entity("gps_location")
export class GpsLocation {
    @PrimaryGeneratedColumn({ name: "gps_id" })
    gpsId: number | undefined

    @Column({ type: "decimal", precision: 9, scale: 6, nullable: true })
    latitude: number | undefined

    @Column({ type: "decimal", precision: 9, scale: 6, nullable: true })
    longitude: number | undefined

    @CreateDateColumn({ type: "timestamptz", name: "captured_at" })
    capturedAt: Date | undefined

    @Column({ length: 300, nullable: true })
    address: string | undefined

   

    @OneToOne(() => Fault, fault => fault.location)
    fault: Fault = new Fault
}

function OneToOne(arg0: () => typeof Fault, arg1: (fault: any) => any): (target: undefined, context: ClassFieldDecoratorContext<GpsLocation, Fault> & { name: "fault"; private: false; static: false }) => void | ((this: GpsLocation, value: Fault) => Fault) {
    throw new Error("Function not implemented.")
}
