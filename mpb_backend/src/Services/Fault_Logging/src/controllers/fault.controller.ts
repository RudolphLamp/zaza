import { Request, Response } from "express"
import { AppDataSource } from "../data-source"
import { gen_unique_ref_num } from "../utils/generate_Ref_Num"

// POST /api/services/faults - creates a new fault, auto-creates a gps_location row if no gps_id provided
export const create_fault = async (req: Request, res: Response) => {
    const { user_id, parent_category, subcategory_name, title, description, gps_id, latitude, longitude, address } = req.body

    if (!gps_id && !address && !(latitude && longitude)) {
        res.status(400).json({ response: "A fault must have a gps_id or location data (address and/or coordinates)" })
        return
    }

    try {
        const category = await AppDataSource.query(
            `SELECT default_priority FROM fault_categories WHERE parent_category = $1::parent_category_enum AND subcategory_name = $2 AND active_status = true`,
            [parent_category, subcategory_name]
        )
        if (category.length === 0) {
            res.status(404).json({ response: "Fault category not found or inactive" })
            return
        }
        const priority = category[0].default_priority

        let locationId = gps_id

        if (!locationId) {
            const location = await AppDataSource.query(
                `INSERT INTO gps_location (latitude, longitude, address) VALUES ($1, $2, $3) RETURNING gps_id`,
                [latitude || null, longitude || null, address || null]
            )
            locationId = location[0].gps_id
        }

        const ref_num = await gen_unique_ref_num()
        const result = await AppDataSource.query(
            `INSERT INTO faults (ref_num, user_id, parent_category, subcategory_name, title, description, priority, gps_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING *`,
            [ref_num, user_id, parent_category, subcategory_name, title, description, priority, locationId]
        )
        res.status(201).json({ response: result[0] })
    } catch (error) {
        res.status(500).json({ response: "Failed to create fault", error })
    }
}

// GET /api/services/faults - returns all faults, supports optional filters: status, priority, parent_category, subcategory_name, user_id
export const get_all_faults = async (req: Request, res: Response) => {
    const { status, priority, parent_category, subcategory_name, user_id } = req.query

    const conditions: string[] = []
    const values: any[] = []

    if (status) { values.push(status); conditions.push(`f.status = $${values.length}::fault_status`) }
    if (priority) { values.push(priority); conditions.push(`f.priority = $${values.length}::priority_level`) }
    if (parent_category) { values.push(parent_category); conditions.push(`f.parent_category = $${values.length}::parent_category_enum`) }
    if (subcategory_name) { values.push(subcategory_name); conditions.push(`f.subcategory_name = $${values.length}`) }
    if (user_id) { values.push(user_id); conditions.push(`f.user_id = $${values.length}`) }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ""

    try {
        const result = await AppDataSource.query(
            `SELECT f.*, fc.default_priority, g.latitude, g.longitude, g.address
             FROM faults f
             JOIN fault_categories fc ON f.parent_category = fc.parent_category AND f.subcategory_name = fc.subcategory_name
             LEFT JOIN gps_location g ON f.gps_id = g.gps_id
             ${where}
             ORDER BY f.created_at DESC`,
            values
        )
        res.status(200).json({ response: result })
    } catch (error) {
        res.status(500).json({ response: "Failed to retrieve faults", error })
    }
}

// GET /api/services/faults/:id - returns a single fault by fault_id
export const get_fault_by_id = async (req: Request, res: Response) => {
    const { id } = req.params

    try {
        const result = await AppDataSource.query(
            `SELECT f.*, fc.default_priority, fc.department_assigned, g.latitude, g.longitude, g.address
             FROM faults f
             JOIN fault_categories fc ON f.parent_category = fc.parent_category AND f.subcategory_name = fc.subcategory_name
             LEFT JOIN gps_location g ON f.gps_id = g.gps_id
             WHERE f.fault_id = $1`,
            [id]
        )
        if (result.length === 0) {
            res.status(404).json({ response: "Fault not found" })
            return
        }
        res.status(200).json({ response: result[0] })
    } catch (error) {
        res.status(500).json({ response: "Failed to retrieve fault", error })
    }
}

// PUT /api/services/faults/:id - partially updates a fault, stamps resolved_at if status set to Resolved
export const update_fault = async (req: Request, res: Response) => {
    const { id } = req.params
    const { title, description, priority, status, parent_category, subcategory_name } = req.body

    try {
        const result = await AppDataSource.query(
            `UPDATE faults
             SET title = COALESCE($1, title),
                 description = COALESCE($2, description),
                 priority = COALESCE($3::priority_level, priority),
                 status = COALESCE($4::fault_status, status),
                 parent_category = COALESCE($5::parent_category_enum, parent_category),
                 subcategory_name = COALESCE($6, subcategory_name),
                 updated_at = NOW(),
                 resolved_at = CASE WHEN $4 = 'Resolved' THEN NOW() ELSE resolved_at END
             WHERE fault_id = $7
             RETURNING *`,
            [title, description, priority, status, parent_category, subcategory_name, id]
        )
        if (result.length === 0) {
            res.status(404).json({ response: "Fault not found" })
            return
        }
        res.status(200).json({ response: result[0] })
    } catch (error) {
        res.status(500).json({ response: "Failed to update fault", error })
    }
}

// DELETE /api/services/faults/:id - permanently removes a fault
export const delete_fault = async (req: Request, res: Response) => {
    const { id } = req.params

    try {
        const result = await AppDataSource.query(
            `DELETE FROM faults WHERE fault_id = $1 RETURNING fault_id, ref_num`,
            [id]
        )
        if (result.length === 0) {
            res.status(404).json({ response: "Fault not found" })
            return
        }
        res.status(200).json({ response: result[0] })
    } catch (error) {
        res.status(500).json({ response: "Failed to delete fault", error })
    }
}
