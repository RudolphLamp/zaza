import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, JoinColumn } from "typeorm"
import { FaultCategory, ParentCategory, PriorityLevel } from "./FaultCategory"
import { GpsLocation } from "./GpsLocation"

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

    @Column({ type: "enum", enum: ParentCategory, name: "parent_category" })
    parentCategory: ParentCategory

    @Column({ length: 150, name: "subcategory_name" })
    subcategoryName: string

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

    @ManyToOne(() => FaultCategory, category => category.faults)
    @JoinColumn([
        { name: "parent_category", referencedColumnName: "parentCategory" },
        { name: "subcategory_name", referencedColumnName: "subcategoryName" }
    ])
    category: FaultCategory

    @ManyToOne(() => GpsLocation, location => location.faults)
    @JoinColumn({ name: "gps_id" })
    location: GpsLocation
}
