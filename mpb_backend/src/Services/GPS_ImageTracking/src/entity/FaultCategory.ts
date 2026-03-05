import { Entity, PrimaryColumn, Column, OneToMany } from "typeorm"
import { Fault } from "./Faults"

export enum ParentCategory {
    WATER = "Water",
    ELECTRICITY = "Electricity",
    ROADS = "Roads",
    SANITATION = "Sanitation"
}

export enum PriorityLevel {
    LOW = "LOW",
    MED = "MED",
    HIGH = "HIGH",
    CRITICAL = "CRITICAL"
}

@Entity("fault_categories")
export class FaultCategory {
    @PrimaryColumn({ type: "enum", enum: ParentCategory, name: "parent_category" })
    parentCategory: ParentCategory | undefined

    @PrimaryColumn({ length: 150, name: "subcategory_name" })
    subcategoryName: string | undefined

    @Column({ type: "text", nullable: true })
    description: string | undefined

    @Column({ type: "enum", enum: PriorityLevel, default: PriorityLevel.LOW, name: "default_priority" })
    defaultPriority: PriorityLevel | undefined

    @Column({ length: 100, nullable: true, name: "department_assigned" })
    departmentAssigned: string | undefined

    @Column({ nullable: true, name: "estimated_resolution_time" })
    estimatedResolutionTime: string | undefined

    @Column({ default: false, name: "requires_field_work" })
    requiresFieldWork: boolean | undefined

    @Column({ default: true, name: "active_status" })
    activeStatus: boolean | undefined

    @OneToMany(() => Fault, (fault: { category: any }) => fault.category)
    faults: Fault[] | undefined
}