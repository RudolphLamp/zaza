import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, JoinColumn } from "typeorm"
import { Fault } from "./Faults"

export enum ImageType {
    INITIAL_REPORT = "initial_report",
    COMPLETION_EVIDENCE = "completion_evidence"
}

@Entity("fault_images")
export class FaultImage {
    @PrimaryGeneratedColumn({ name: "image_id" })
    imageId: number | undefined

    @Column({ name: "fault_id" })
    faultId: number | undefined

    @Column({ length: 500, name: "image_url" })
    imageUrl: string | undefined

    @Column({ 
        type: "enum", 
        enum: ImageType, 
        name: "image_type" 
    })
    imageType: ImageType | undefined

    @Column({ name: "uploaded_by" })
    uploadedBy: number | undefined

    @CreateDateColumn({ type: "timestamptz", name: "uploaded_at" })
    uploadedAt: Date | undefined

    @ManyToOne(() => Fault, (fault: { images: any }) => fault.images)
    @JoinColumn({ name: "fault_id" })
    fault: Fault | undefined
}