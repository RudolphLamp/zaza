import { Entity, PrimaryGeneratedColumn, Column, OneToMany, Unique } from "typeorm"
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
@Unique(["parentCategory", "subcategoryName"])
export class FaultCategory {
    @PrimaryGeneratedColumn({ name: "category_id" })
    categoryId: number

    @Column({ type: "enum", enum: ParentCategory, name: "parent_category" })
    parentCategory: ParentCategory

    @Column({ length: 150, name: "subcategory_name" })
    subcategoryName: string

    @Column({ type: "text", nullable: true })
    description: string

    @Column({ type: "enum", enum: PriorityLevel, default: PriorityLevel.LOW, name: "default_priority" })
    defaultPriority: PriorityLevel

    @Column({ length: 100, nullable: true, name: "department_assigned" })
    departmentAssigned: string

    @Column({ nullable: true, name: "estimated_resolution_time" })
    estimatedResolutionTime: string

    @Column({ default: false, name: "requires_field_work" })
    requiresFieldWork: boolean

    @Column({ default: true, name: "active_status" })
    activeStatus: boolean

    @OneToMany(() => Fault, fault => fault.category)
    faults: Fault[]
}