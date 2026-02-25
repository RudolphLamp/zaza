import { Router, Request, Response } from "express";
import { PrismaClient } from "@prisma/client";

const router = Router();
const prisma=new PrismaClient();


router.get("/", async (req: Request, res: Response) => {
  try{

	const accounts=await prisma.account.findMany({ take: 10});

	res.json({success: true, count: accounts.length, data: accounts})
  }catch(error){

	res.status(500).json({success:false, error : (error as Error).message});
  }
});

//Retrieves disputes made by a specific user(accID)
router.get("/:accID/disputes",async (req: Request, res: Response) => {
  try{
	const raw=req.params.accID;
	const accIDStr=Array.isArray(raw)?raw[0]:raw??"";
	const accID=parseInt(accIDStr,10);

	if(Number.isNaN(accID)){
		return res.status(400).json({success: false, error:"Invalid accID paramater"});
	}

	const disputes=await prisma.billingDispute.findMany({ where: { account_id: accID} });

	return res.json({success:true,count:disputes.length, data:disputes});
  }catch(error){

	res.status(500).json({success:false, error : (error as Error).message});
  }
});

//Create a new dispute
router.post("/newDispute", async (req: Request, res: Response) => {
  try{
	const{accID,month,reason,description}=req.body;
	const dispute=await prisma.billingDispute.create({
		data: { 
			account_id: accID,
			month: new Date(month),
			reason,
			description
		}});

		res.status(201).json({success:true, data: dispute});
  }catch(error){

	res.status(500).json({success:false, error : (error as Error).message});
  }
});

export default router;
