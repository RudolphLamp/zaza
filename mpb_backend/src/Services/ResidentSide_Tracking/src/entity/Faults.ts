import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn, JoinColumn } from "typeorm"
import { FaultCategory, PriorityLevel } from "./FaultCategory"
import { GpsLocation } from "./GpsLocation"
import { FaultImage } from "./FaultImage"

export enum FaultStatus {
    LOGGED = "Logged",
    PENDING = "Pending",
    IN_PROGRESS = "In Progress",
    QUALITY_CHECK = "Quality Check",
    RESOLVED = "Resolved",
    CLOSED = "Closed"
}

@Entity("faults")
export class Fault {
    @PrimaryGeneratedColumn({ name: "fault_id" })
    faultId: number

    @Column({ unique: true, length: 20, name: "ref_num" })
    refNum: string

    @Column({ name: "user_id" })
    userId: number

    @Column({ name: "category_id" })
    categoryId: number

    @Column({ length: 200 })
    title: string

    @Column({ type: "text", nullable: true })
    description: string

    @Column({ type: "enum", enum: PriorityLevel, default: PriorityLevel.LOW })
    priority: PriorityLevel

    @Column({ type: "enum", enum: FaultStatus, default: FaultStatus.LOGGED })
    status: FaultStatus

    @CreateDateColumn({ type: "timestamptz", name: "created_at" })
    createdAt: Date

    @UpdateDateColumn({ type: "timestamptz", name: "updated_at" })
    updatedAt: Date

    @Column({ type: "timestamptz", nullable: true, name: "resolved_at" })
    resolvedAt: Date

    @Column({ nullable: true, name: "gps_id" })
    gpsId: number

    @Column({ length: 300, nullable: true, name: "address_text" })
    addressText: string

    @Column({ nullable: true, name: "assigned_to" })
    assignedTo: number

    @ManyToOne(() => FaultCategory, category => category.faults)
    @JoinColumn({ name: "category_id" })
    category: FaultCategory

    @ManyToOne(() => GpsLocation, location => location.faults)
    @JoinColumn({ name: "gps_id" })
    location: GpsLocation

    @OneToMany(() => FaultImage, image => image.fault)
    images: FaultImage[]
}