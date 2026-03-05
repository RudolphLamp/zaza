import { Request, Response } from "express"
import { AppDataSource } from "../data-source"
import { FaultImage, ImageType } from "../entities/FaultImage"
import { Fault } from "../entities/Faults"
import { fileURLToPath } from 'url'
import path from 'path'
import fs from 'fs'
import { dirname } from 'path'

// POST /api/faults/:faultId/fault_images - Upload image for a fault
export const upload_fault_image = async (req: Request, res: Response) => {
    const { faultId } = req.params
    const { image_type, uploaded_by } = req.body
    const file = req.file

    // Validation
    if (!file) {
        res.status(400).json({ 
            status: "error", 
            message: "No file uploaded", 
            response: null 
        })
        return
    }

    // Check if fault exists
    try {
        const fault = await AppDataSource.getRepository(Fault)
            .findOneBy({ faultId: parseInt(faultId) })
        
        if (!fault) {
            res.status(404).json({ 
                status: "error", 
                message: "Fault not found", 
                response: null 
            })
            return
        }

        // Validate image type
        if (!Object.values(ImageType).includes(image_type)) {
            res.status(400).json({ 
                status: "error", 
                message: "Invalid image type. Must be 'initial_report' or 'completion_evidence'", 
                response: null 
            })
            return
        }

        // Create image URL (in production, this would be your CDN/cloud storage URL)
        const baseUrl = `${req.protocol}://${req.get('host')}`
        const imageUrl = `${baseUrl}/uploads/${file.filename}`

        // Save to database
        const imageRepository = AppDataSource.getRepository(FaultImage)
        const newImage = imageRepository.create({
            faultId: parseInt(faultId),
            imageUrl: imageUrl,
            imageType: image_type,
            uploadedBy: parseInt(uploaded_by)
        })

        await imageRepository.save(newImage)

        res.status(201).json({
            status: "success",
            message: "Image uploaded successfully",
            response: {
                image_id: newImage.imageId,
                fault_id: newImage.faultId,
                image_url: newImage.imageUrl,
                image_type: newImage.imageType,
                uploaded_by: newImage.uploadedBy,
                uploaded_at: newImage.uploadedAt
            }
        })
    } catch (error) {
        res.status(500).json({ 
            status: "error", 
            message: "Failed to upload image", 
            response: null,
            error: error 
        })
    }
}

// GET /api/faults/:faultId/fault_images - Get all images for a fault
export const get_fault_images = async (req: Request, res: Response) => {
    const { faultId } = req.params
    const { image_type } = req.query

    try {
        // Check if fault exists
        const fault = await AppDataSource.getRepository(Fault)
            .findOneBy({ faultId: parseInt(faultId) })
        
        if (!fault) {
            res.status(404).json({ 
                status: "error", 
                message: "Fault not found", 
                response: null 
            })
            return
        }

        // Build query
        const queryBuilder = AppDataSource.getRepository(FaultImage)
            .createQueryBuilder("fi")
            .where("fi.faultId = :faultId", { faultId: parseInt(faultId) })

        if (image_type) {
            queryBuilder.andWhere("fi.imageType = :imageType", { imageType: image_type })
        }

        const images = await queryBuilder
            .orderBy("fi.uploadedAt", "DESC")
            .getMany()

        // Format response
        const formattedImages = images.map((img: { imageId: any; imageUrl: any; imageType: any; uploadedAt: any }) => ({
            image_id: img.imageId,
            image_url: img.imageUrl,
            image_type: img.imageType,
            uploaded_at: img.uploadedAt
        }))

        res.status(200).json({
            status: "success",
            message: "Images retrieved successfully",
            response: formattedImages
        })
    } catch (error) {
        res.status(500).json({ 
            status: "error", 
            message: "Failed to retrieve images", 
            response: null,
            error: error 
        })
    }
}

// GET /api/fault_images/:imageId - Get single image
export const get_image_by_id = async (req: Request, res: Response) => {
    const { imageId } = req.params

    try {
        const image = await AppDataSource.getRepository(FaultImage)
            .findOneBy({ imageId: parseInt(imageId) })

        if (!image) {
            res.status(404).json({ 
                status: "error", 
                message: "Image not found", 
                response: null 
            })
            return
        }

        res.status(200).json({
            status: "success",
            message: "Image retrieved successfully",
            response: {
                image_id: image.imageId,
                fault_id: image.faultId,
                image_url: image.imageUrl,
                image_type: image.imageType,
                uploaded_at: image.uploadedAt
            }
        })
    } catch (error) {
        res.status(500).json({ 
            status: "error", 
            message: "Failed to retrieve image", 
            response: null,
            error: error 
        })
    }
}

// DELETE /api/fault_images/:imageId - Delete image
export const delete_fault_image = async (req: Request, res: Response) => {
    const { imageId } = req.params

    try {
        const imageRepository = AppDataSource.getRepository(FaultImage)
        const image = await imageRepository.findOneBy({ imageId: parseInt(imageId) })

        if (!image) {
            res.status(404).json({ 
                status: "error", 
                message: "Image not found", 
                response: null 
            })
            return
        }

  

// Then use it normally

       const filename = path.basename(image.imageUrl)
const filePath = path.join(process.cwd(), 'uploads', filename)
        
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath)
        }

        // Delete from database
        await imageRepository.remove(image)

        res.status(200).json({
            status: "success",
            message: "Image deleted successfully",
            response: null
        })
    } catch (error) {
        res.status(500).json({ 
            status: "error", 
            message: "Failed to delete image", 
            response: null,
            error: error 
        })
    }
}