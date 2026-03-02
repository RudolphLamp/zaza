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
export const get_fault_by_id = async(req:Request, res:Response) =>{
    try{
        const {fault_id} = req.params; 
        
        const faultRepo = AppDataSource.getRepository(Fault);

        const fault = await faultRepo.findOne({
            select:{
                refNum:true,
                status:true,
                createdAt:true,
                updatedAt:true
            },
            where: {faultId: Number(fault_id)}
        });
        if(!fault){
            return res.status(404).json({
                response: "Fault not found"
            });
        }
        res.status(200).json({response: 
            fault
        });
    }
    catch(error){
        res.status(500).json({
            response: 
                "Failed to retrieve fault.", error
        })
    }


}

export const get_fault_by_cat_id = async(req:Request, res:Response) =>{
    try{
        const {ref_num} = req.params; 
        
        const faultRepo = AppDataSource.getRepository(Fault);

        const fault = await faultRepo.findOne({
            where: {faultId: Number(ref_num)}
        });
        if(!fault){
            return res.status(404).json({
                response: "Fault not found"
            });
        }
        res.status(200).json({response: 
            fault
        });
    }
    catch(error){
        res.status(500).json({
            response: 
                "Failed to retrieve fault.", error
        })
    }


}

export const get_by_status_location = async(req:Request, res:Response) =>{
    try{
        const {status: statusParam, gps_id} = req.params;

        const status = Array.isArray(statusParam) ? statusParam[0] : statusParam; //if it is take the first elem

        if (!Object.values(FaultStatus).includes(status as FaultStatus)) {
            return res.status(400).json({
                 message: "Invalid status" 
                });
        }
        const faultRepo = AppDataSource.getRepository(Fault);

        //conv id to num
        const gpsNum = Number(gps_id);
        if(isNaN(gpsNum)){
            return res.status(400).json({
                response: "Invalid GPS ID"
            })
        }

        const faults = await faultRepo.find({
            select:{
                refNum:true,
                status:true,
                createdAt:true,
                updatedAt:true
            },
            where: {status: status as FaultStatus, gpsId:gpsNum},
            relations: ["category", "location", "images"]
        });

        if(faults.length === 0){
            return res.status(404).json({
                response: "No faults found"
            });
        }
        res.status(200).json(faults);

    }
    catch(err){
        res.status(500).json({
            response: "Failed to retrieve faults",err
        })
    }
}

export const get_by_priority_location = async(req:Request, res:Response) =>{
    try {
    const initPriority = req.params.defaultPriority;
    const gpsIdParam = req.params.gps_id;

    const priorityStr = Array.isArray(initPriority) ? initPriority[0] : initPriority;
    const priority = priorityStr.toUpperCase() as PriorityLevel;

    if (!Object.values(PriorityLevel).includes(priority)) {
      return res.status(400).json({ message: "Invalid priority" });
    }

    const gpsNum = Number(gpsIdParam);
    if (isNaN(gpsNum)) {
      return res.status(400).json({ message: "Invalid GPS ID" });
    }

    const faultRepo = AppDataSource.getRepository(Fault);

    const faults = await faultRepo.find({
      where: { priority, gpsId: gpsNum },
      relations: ["category", "location", "images"],
    });

    if (!faults.length) {
      return res.status(404).json({ message: "No faults found" });
    }

    res.status(200).json(faults);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to retrieve fault." });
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
    })

    if (faults.length === 0){
        res.status(404).json({
            response: "No faults for this user"
        });
    }
    res.status(200).json({
        response: faults
    });
}catch(err){
    res.status(500).json({
        response: "Error occurred while retrieving user faults"
    })
}



}

export const get_location_faults = async(req:Request, res:Response) =>{
    try{
        const { gps_id } = req.params;

    if(!gps_id){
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
                gpsId: Number(gps_id)
            }
    })

    if (faults.length === 0){
        res.status(404).json({
            response: "No faults for this area"
        });
    }
    res.status(200).json({
        response: faults
    });
}catch(err){
    res.status(500).json({
        response: "Error occurred while retrieving GPS"
    })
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

//PATCH (UPDATE) OPERATIONS
export const update_fault_title = async (req: Request, res: Response) => {
    try {

        const ref_num = req.params.ref_num as string;
        const { title } = req.body;

        const faultRepo = AppDataSource.getRepository(Fault);

        const fault = await faultRepo.findOne({
            where: { refNum: (ref_num) }
        });

        if (!fault) {
            return res.status(404).json({
                response: "Fault not found"
            });
        }

        fault.title = title;

        await faultRepo.save(fault);

        res.status(200).json({
            response: "Title updated"
        });

    } catch (error) {
        res.status(500).json({
            response: "Failed to update title",
            error
        });
    }
};

export const update_fault_location = async (req: Request, res: Response) => {
    try {

        const ref_num = req.params.ref_num as string;
        const { gpsId, addressText } = req.body;

        const faultRepo = AppDataSource.getRepository(Fault);

        const fault = await faultRepo.findOne({
            where: { refNum: (ref_num) }
        });

        if (!fault) {
            return res.status(404).json({
                response: "Fault not found"
            });
        }

        fault.gpsId = gpsId;
        fault.addressText = addressText;

        await faultRepo.save(fault);

        res.status(200).json({
            response: "Location updated"
        });

    } catch (error) {
        res.status(500).json({
            response: "Failed to update location",
            error
        });
    }
};

export const update_fault_description = async (req: Request, res: Response) => {
    try {

        const ref_num = req.params.ref_num as string;
        const { description } = req.body;

        const faultRepo = AppDataSource.getRepository(Fault);

        const fault = await faultRepo.findOne({
            where: { refNum: (ref_num) }
        });

        if (!fault) {
            return res.status(404).json({
                response: "Fault not found"
            });
        }

        fault.description = description;

        await faultRepo.save(fault);

        res.status(200).json({
            response: "Description updated",
            fault
        });

    } catch (error) {
        res.status(500).json({
            response: "Failed to update description",
            error
        });
    }
};

export const cancel_fault = async (req: Request, res: Response) => {
    try {

        const ref_num = req.params.ref_num as string;

        const faultRepo = AppDataSource.getRepository(Fault);

        const fault = await faultRepo.findOne({
            where: { refNum: (ref_num) }
        });

        if (!fault) {
            return res.status(404).json({
                response: "Fault not found"
            });
        }

        fault.status = FaultStatus.CLOSED;

        await faultRepo.save(fault);

        res.status(200).json({
            response: "Fault cancelled"
        });

    } catch (error) {
        res.status(500).json({
            response: "Failed to cancel fault",
            error
        });
    }
};

export const remove_fault = async(req: Request, res: Response) => {
    try{
        const fault_ref = req.params.ref_num as string;
        // const { fault_ref } = req.params

        if(!fault_ref){
            res.status(400).json({
                response: "Please enter a reference number "
            })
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

        res.status(200).json(
            { 
                response: "Fault was successfully deleted" 
            });
        
    res.status(200).json({
        response: "Fault was successfully deleted"
    })
   }
    catch(err){
        res.status(500).json({
            response:
            "Error occurred while trying to delete fault"
        })
    }
}

export const add_fault = async(req: Request, res: Response) =>{
    try{    
        const { user_id, category_id, title, description, priority, gps_id, address_text } = req.body

        if (!user_id || !category_id || !title) {
            return res.status(400).json({ response: "user_id, category_id and title are required" })
        }

        const ref_num = await create_ref_num(req,res);
    
        const faultRepo = AppDataSource.getRepository(Fault)
        
        const fault = faultRepo.create({
            refNum:      ref_num,
            userId:      user_id,
            categoryId:  category_id,
            title,
            description,
            priority,
            gpsId:       gps_id,
            addressText: address_text,
            status:      FaultStatus.LOGGED
        })

        const saved = await faultRepo.save(fault)

        res.status(201).json(saved)

    } catch (err) {
        res.status(500).json({ response: "Error occurred while trying to add fault" })
    }

}