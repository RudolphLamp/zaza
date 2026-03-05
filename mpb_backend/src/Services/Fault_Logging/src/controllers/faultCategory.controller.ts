import { Request, Response } from "express"
import { AppDataSource } from "../data-source"

// POST /api/services/fault_categories - creates a new fault category using composite PK (parent_category, subcategory_name)
export const create_category = async (req: Request, res: Response) => {
    const { parent_category, subcategory_name, description, default_priority, department_assigned, estimated_resolution_time, requires_field_work } = req.body

    try {
        const result = await AppDataSource.query(
            `INSERT INTO fault_categories (parent_category, subcategory_name, description, default_priority, department_assigned, estimated_resolution_time, requires_field_work)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             RETURNING *`,
            [parent_category, subcategory_name, description, default_priority || "LOW", department_assigned, estimated_resolution_time, requires_field_work ?? false]
        )
        res.status(201).json({ response: result[0] })
    } catch (error) {
        res.status(500).json({ response: "Failed to create category", error })
    }
}

// GET /api/services/fault_categories - returns all active categories
export const get_all_categories = async (req: Request, res: Response) => {
    try {
        const result = await AppDataSource.query(
            `SELECT * FROM fault_categories WHERE active_status = true ORDER BY parent_category, subcategory_name`
        )
        res.status(200).json({ response: result })
    } catch (error) {
        res.status(500).json({ response: "Failed to retrieve categories", error })
    }
}

// GET /api/services/fault_categories/:parent_category/:subcategory_name - returns a single active category
export const get_category_by_id = async (req: Request, res: Response) => {
    const { parent_category, subcategory_name } = req.params

    try {
        const result = await AppDataSource.query(
            `SELECT * FROM fault_categories WHERE parent_category = $1::parent_category_enum AND subcategory_name = $2 AND active_status = true`,
            [parent_category, subcategory_name]
        )
        if (result.length === 0) {
            res.status(404).json({ response: "Category not found or inactive" })
            return
        }
        res.status(200).json({ response: result[0] })
    } catch (error) {
        res.status(500).json({ response: "Failed to retrieve category", error })
    }
}

// PUT /api/services/fault_categories/:parent_category/:subcategory_name - partially updates a category
export const update_category = async (req: Request, res: Response) => {
    const { parent_category, subcategory_name } = req.params
    const { description, default_priority, department_assigned, estimated_resolution_time, requires_field_work } = req.body

    try {
        const result = await AppDataSource.query(
            `UPDATE fault_categories
             SET description = COALESCE($1, description),
                 default_priority = COALESCE($2::priority_level, default_priority),
                 department_assigned = COALESCE($3, department_assigned),
                 estimated_resolution_time = COALESCE($4, estimated_resolution_time),
                 requires_field_work = COALESCE($5, requires_field_work)
             WHERE parent_category = $6::parent_category_enum AND subcategory_name = $7 AND active_status = true
             RETURNING *`,
            [description, default_priority, department_assigned, estimated_resolution_time, requires_field_work, parent_category, subcategory_name]
        )
        if (result.length === 0) {
            res.status(404).json({ response: "Category not found or inactive" })
            return
        }
        res.status(200).json({ response: result[0] })
    } catch (error) {
        res.status(500).json({ response: "Failed to update category", error })
    }
}

// DELETE /api/services/fault_categories/:parent_category/:subcategory_name - soft deletes by setting active_status = false
export const delete_category = async (req: Request, res: Response) => {
    const { parent_category, subcategory_name } = req.params

    try {
        const result = await AppDataSource.query(
            `UPDATE fault_categories SET active_status = false WHERE parent_category = $1::parent_category_enum AND subcategory_name = $2 RETURNING parent_category, subcategory_name, active_status`,
            [parent_category, subcategory_name]
        )
        if (result.length === 0) {
            res.status(404).json({ response: "Category not found" })
            return
        }
        res.status(200).json({ response: result[0] })
    } catch (error) {
        res.status(500).json({ response: "Failed to delete category", error })
    }
}
