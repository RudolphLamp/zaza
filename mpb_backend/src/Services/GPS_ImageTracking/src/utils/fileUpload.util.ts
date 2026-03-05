import fs from 'fs'
import path from 'path'
import { promisify } from 'util'

const unlinkAsync = promisify(fs.unlink)
const mkdirAsync = promisify(fs.mkdir)
const accessAsync = promisify(fs.access)

export interface FileInfo {
    filename: string
    originalName: string
    mimeType: string
    size: number
    path: string
    url: string
}

export class FileUploadUtil {
    private static uploadDir = path.join(__dirname, '../../uploads')
    private static baseUrl: string = process.env.BASE_URL || 'http://localhost:3000'

    /**
     * Ensures the upload directory exists
     */
    static async ensureUploadDirectory(): Promise<void> {
        try {
            await accessAsync(this.uploadDir)
        } catch (error) {
            // Directory doesn't exist, create it
            await mkdirAsync(this.uploadDir, { recursive: true })
        }
    }

    /**
     * Generate a unique filename
     */
    static generateUniqueFilename(originalName: string): string {
        const timestamp = Date.now()
        const random = Math.round(Math.random() * 1E9)
        const extension = path.extname(originalName)
        const basename = path.basename(originalName, extension)
            .replace(/[^a-z0-9]/gi, '-') // Replace special chars with hyphens
            .toLowerCase()
        
        return `${basename}-${timestamp}-${random}${extension}`
    }

    /**
     * Get the full file path
     */
    static getFilePath(filename: string): string {
        return path.join(this.uploadDir, filename)
    }

    /**
     * Get the public URL for a file
     */
    static getFileUrl(filename: string): string {
        return `${this.baseUrl}/uploads/${filename}`
    }

    /**
     * Validate file type against allowed types
     */
    static isValidFileType(mimetype: string, allowedTypes: string[] = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif']): boolean {
        return allowedTypes.includes(mimetype)
    }

    /**
     * Validate file size
     */
    static isValidFileSize(size: number, maxSizeInMB: number = 5): boolean {
        const maxSizeInBytes = maxSizeInMB * 1024 * 1024
        return size <= maxSizeInBytes
    }

    /**
     * Get file extension from mimetype
     */
    static getExtensionFromMimeType(mimetype: string): string {
        const mimeToExt: { [key: string]: string } = {
            'image/jpeg': '.jpg',
            'image/jpg': '.jpg',
            'image/png': '.png',
            'image/gif': '.gif',
            'image/webp': '.webp'
        }
        return mimeToExt[mimetype] || '.bin'
    }

    /**
     * Delete a file by filename
     */
    static async deleteFile(filename: string): Promise<boolean> {
        try {
            const filePath = this.getFilePath(filename)
            await unlinkAsync(filePath)
            return true
        } catch (error) {
            console.error('Error deleting file:', error)
            return false
        }
    }

    /**
     * Delete multiple files
     */
    static async deleteFiles(filenames: string[]): Promise<{ success: string[], failed: string[] }> {
        const results = {
            success: [] as string[],
            failed: [] as string[]
        }

        for (const filename of filenames) {
            const deleted = await this.deleteFile(filename)
            if (deleted) {
                results.success.push(filename)
            } else {
                results.failed.push(filename)
            }
        }

        return results
    }

    /**
     * Check if file exists
     */
    static async fileExists(filename: string): Promise<boolean> {
        try {
            const filePath = this.getFilePath(filename)
            await accessAsync(filePath)
            return true
        } catch {
            return false
        }
    }

    /**
     * Get file info
     */
    static async getFileInfo(filename: string): Promise<FileInfo | null> {
        try {
            const filePath = this.getFilePath(filename)
            const stats = await fs.promises.stat(filePath)
            
            return {
                filename,
                originalName: filename, // You might want to store original name separately
                mimeType: this.getMimeTypeFromExtension(path.extname(filename)),
                size: stats.size,
                path: filePath,
                url: this.getFileUrl(filename)
            }
        } catch (error) {
            return null
        }
    }

    /**
     * Get mime type from file extension
     */
    private static getMimeTypeFromExtension(ext: string): string {
        const extToMime: { [key: string]: string } = {
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.png': 'image/png',
            '.gif': 'image/gif',
            '.webp': 'image/webp'
        }
        return extToMime[ext.toLowerCase()] || 'application/octet-stream'
    }

    /**
     * Sanitize filename (remove paths, special characters)
     */
    static sanitizeFilename(filename: string): string {
        // Remove any path information
        let sanitized = path.basename(filename)
        
        // Replace special characters with hyphens
        sanitized = sanitized.replace(/[^a-zA-Z0-9.-]/g, '-')
        
        // Prevent directory traversal attempts
        sanitized = sanitized.replace(/\.\./g, '')
        
        return sanitized
    }

    /**
     * Format file size for display
     */
    static formatFileSize(bytes: number): string {
        if (bytes === 0) return '0 Bytes'
        
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    /**
     * Clean up old/unused files (can be run as a cron job)
     */
    static async cleanupOldFiles(daysOld: number = 30): Promise<number> {
        try {
            const files = await fs.promises.readdir(this.uploadDir)
            const now = Date.now()
            const maxAge = daysOld * 24 * 60 * 60 * 1000
            let deletedCount = 0

            for (const file of files) {
                const filePath = path.join(this.uploadDir, file)
                const stats = await fs.promises.stat(filePath)
                
                if (now - stats.mtimeMs > maxAge) {
                    await unlinkAsync(filePath)
                    deletedCount++
                }
            }

            return deletedCount
        } catch (error) {
            console.error('Error cleaning up old files:', error)
            return 0
        }
    }
}