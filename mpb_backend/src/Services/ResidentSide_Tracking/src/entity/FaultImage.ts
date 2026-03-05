import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from "typeorm"
import { Fault } from "./Faults"

export enum ImageType {
    INITIAL_REPORT = "Initial_Report",
    COMPLETION_EVIDENCE = "Completion_Evidence"
}

@Entity("fault_images")
export class FaultImage {
    @PrimaryGeneratedColumn({ name: "image_id" })
    imageId: number

    @Column({ name: "fault_id" })
    faultId: number

    @Column({ type: "text", name: "image_url" })
    imageUrl: string

    @Column({ name: "uploaded_by" })
    uploadedBy: number

    @CreateDateColumn({ type: "timestamptz", name: "uploaded_at" })
    uploadedAt: Date

    @Column({ type: "enum", enum: ImageType, default: ImageType.INITIAL_REPORT, name: "image_type" })
    imageType: ImageType

    @ManyToOne(() => Fault, fault => fault.images, { onDelete: "CASCADE" })
    @JoinColumn({ name: "fault_id" })
    fault: Fault
}
