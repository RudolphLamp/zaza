import { Request, response, Response } from "express"; // used for responses
import { AppDataSource } from "../data-source";
import { gen_unique_ref_num } from "../utils/generate_Ref_Num"
import { Fault , FaultStatus, } from "../entity/Faults";
import { FaultCategory, ParentCategory, PriorityLevel } from "../entity/FaultCategory";
import { IsNull } from "typeorm";

export const create_ref_num = async (req: Request,res: Response) =>{
try {
        const ref_num = await gen_unique_ref_num()
        return ref_num;
    } catch (error) {
        throw new Error("Failed to generate ref number");
    }
}

//GET OPERATIONS
export const get_by_status_location = async (req: Request, res: Response) => {
    try {
        const { status: statusParam, longitude, latitude } = req.params

        const status = Array.isArray(statusParam) ? statusParam[0] : statusParam

        if (!Object.values(FaultStatus).includes(status as FaultStatus)) {
            return res.status(400).json(
                { 
                    message: "Invalid status" 
                });
        }

        const lon = parseFloat(longitude as string);
        const lat = parseFloat(latitude as string);

        if (isNaN(lon) || isNaN(lat)) {
            return res.status(400).json(
                { 
                    response: "Invalid longitude or latitude" 
                });
        }

        const faultRepo = AppDataSource.getRepository(Fault);

        const faults = await faultRepo.find({
            select: { 
                refNum: true,
                status: true,
                createdAt: true,
                updatedAt: true 
            },
                
            where: {
                status: status as FaultStatus,
                location: { longitude: lon, latitude: lat }
            },
            relations: ["category", "location", "images"]
        });

        if (faults.length === 0) {
            return res.status(404).json(
                { 
                    response: "No faults found" 
                })
        }

        res.status(200).json(faults);

    } catch (err) {
        res.status(500).json({ response: "Failed to retrieve faults", err })
    }
}

export const get_by_priority_location = async (req: Request, res: Response) => {
    try {
        const { defaultPriority, longitude, latitude } = req.params

        const priority = (Array.isArray(defaultPriority) ? defaultPriority[0] : defaultPriority).toUpperCase() as PriorityLevel

        if (!Object.values(PriorityLevel).includes(priority)) {
            return res.status(400).json({ message: "Invalid priority" })
        }

        const lon = parseFloat(longitude as string)
        const lat = parseFloat(latitude as string)

        if (isNaN(lon) || isNaN(lat)) {
            return res.status(400).json({ response: "Invalid longitude or latitude" })
        }

        const faultRepo = AppDataSource.getRepository(Fault)

        const faults = await faultRepo.find({
            where: {
                priority,
                location: { longitude: lon, latitude: lat }
            },
            relations: ["category", "location", "images"]
        })

        if (!faults.length) {
            return res.status(404).json({ message: "No faults found" })
        }

        res.status(200).json(faults)

    } catch (error) {
        res.status(500).json({ message: "Failed to retrieve fault." })
    }
}

export const get_user_faults = async(req:Request, res:Response) =>{
    try{
        const { user_id } = req.params;

    if(!user_id){
        return res.status(400).json({
           response: "User ID is required"
        })
    }

    //init repo
    const faultRepo = AppDataSource.getRepository(Fault);
    
    const faults = await faultRepo.find({
        select: {
        faultId: true,
        refNum: true,
        title: true,
        status: true,
        createdAt: true
    },
        where:{
                userId: Number(user_id)
            }
    });

    if (faults.length === 0){
        return res.status(404).json({
            response: "No faults for this user"
        });
    }
    res.status(200).json({
        response: faults
    });
}catch(err){
    res.status(500).json({
        response: "Error occurred while retrieving user faults"
    });
}

}

export const get_location_faults = async (req: Request, res: Response) => {
    try {
        const longitude = req.params.longitude as string
        const latitude = req.params.latitude as string

        const lon = parseFloat(longitude)
        const lat = parseFloat(latitude)
        
        if (isNaN(lon) || isNaN(lat)) {
            return res.status(400).json({ response: "Invalid longitude or latitude" })
        }

        const faultRepo = AppDataSource.getRepository(Fault)

        const faults = await faultRepo.find({
            select: {
                faultId: true,
                refNum: true,
                title: true,
                status: true,
                createdAt: true
            },
            where: {
                location: {
                    longitude: lon,
                    latitude: lat
                }
            },
            relations: ["location"]
        })

        if (faults.length === 0) {
            return res.status(404).json({ response: "No faults found for this location" })
        }

        res.status(200).json({ response: faults })

    } catch (err) {
        res.status(500).json({ response: "Error occurred while retrieving faults by location" })
    }
}

export const get_fault_details = async (req: Request, res: Response) => {
    try {

        const { fault_id } = req.params;

        const faultRepo = AppDataSource.getRepository(Fault);

        const fault = await faultRepo.findOne({
            where: {
                faultId: Number(fault_id)
            },
            relations: [
                "category",
                "location",
                "images"
            ]
        });

        if (!fault) {
            return res.status(404).json({
                response: "Fault not found"
            });
        }

        res.status(200).json(fault);

    } catch (error) {
        res.status(500).json({
            response: "Failed to retrieve fault",
            error
        });
    }
};

export const get_fault_by_ref_num = async (req: Request, res: Response) => {
    try {

        const ref_num = req.params.ref_num as string;

        const faultRepo = AppDataSource.getRepository(Fault);

        const fault = await faultRepo.findOne({
            where: {
                refNum: ref_num
            }
        });

        if (!fault) {
            return res.status(404).json({
                response: "Fault not found"
            });
        }

        res.status(200).json(fault);

    } catch (error) {
        res.status(500).json({
            response: "Failed to retrieve fault",
            error
        });
    }
};

export const get_fault_status = async (req: Request, res: Response) => {
    try {

        const ref_num = String(req.params.ref_num);

        const faultRepo = AppDataSource.getRepository(Fault);

        const fault = await faultRepo.findOne({
            select: {
                refNum: true,
                status: true,
                createdAt: true,
                updatedAt: true
            },
            where: {
                refNum: ref_num
            }
        });

        if (!fault) {
            return res.status(404).json({
                response: "Fault not found"
            });
        }

        res.status(200).json(fault);

    } catch (error) {
        res.status(500).json({
            response: "Failed to retrieve fault status",
            error
        });
    }
};

export const get_user_fault_count = async (req: Request, res: Response) => {
    try {

        const { user_id } = req.params;

        const faultRepo = AppDataSource.getRepository(Fault);

        const count = await faultRepo.count({
            where: {
                userId: Number(user_id)
            }
        });

        res.status(200).json({
            totalFaults: count
        });

    } catch (error) {
        res.status(500).json({
            response: "Failed to count faults",
            error
        });
    }
};

//DELETE
export const remove_fault = async(req: Request, res: Response) => {
    try{
        const fault_ref = req.params.ref_num as string;
        // const { fault_ref } = req.params

        if(!fault_ref){
            res.status(400).json({
                response: "Please enter a reference number "
            });
        }

        const faultRepo = AppDataSource.getRepository(Fault);

        const fault = await faultRepo.findOne({
            where: {
                refNum : fault_ref
            }
        });

        if(!fault){
            if(!fault_ref){
            return res.status(404).json({
                response: "Fault not found"
                });
            }
        }
        
        if (fault!.status !== FaultStatus.LOGGED) {
            return res.status(403).json(
            {
                response: "Cannot delete a fault that is already in progress"
            });
        }

        await faultRepo.remove(fault!)

    return  res.status(200).json(
        { 
            response: "Fault was successfully deleted" 
        });
    }
    catch(err){
        res.status(500).json({
            response:
            "Error occurred while trying to delete fault"
        })
    }
}