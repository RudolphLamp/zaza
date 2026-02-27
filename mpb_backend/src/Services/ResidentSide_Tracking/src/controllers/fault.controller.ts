import { Request, Response } from "express"; // used for responses
import { AppDataSource } from "../data-source";
import { gen_unique_ref_num } from "../utils/generate_Ref_Num"

export const create_ref_num = async (req: Request,res: Response) =>{
try {
        const ref_num = await gen_unique_ref_num()
        res.status(201).json({ ref_num })
    } catch (error) {
        res.status(500).json({ message: "Failed to generate ref number", error })
    }
}