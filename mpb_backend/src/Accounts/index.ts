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

//Create a new account
router.post("/newAccount", async (req: Request, res: Response) => {
	try
	{
		const{user_id,property_address,account_number,balance,due_date} = req.body;
		
		if (!user_id || !property_address || !account_number)
		{
			return res.status(400).json({
				success: false,
				error: "Missing fields: user_id, property_address and/or account_number"
			});
		}

		const existingAccount = await prisma.account.findFirst({
			where: {account_number: account_number}
		});

		if (existingAccount)
		{
			return res.status(400).json({
				success: false,
				error: "Account number already exists"
			});
		}

		const accountData: any = {
			user_id: user_id,
			property_address,
			account_number
		};

		if (balance !== undefined)
		{
			accountData.balance = balance;
		}

		if (due_date) 
		{
			accountData.due_date = new Date(due_date);
		}

		const newAccount = await prisma.account.create({
			data: accountData
		});

		res.status (201).json({
			success: true,
			data: newAccount
		});
	}
	catch (error)
	{
		res.status(500).json({
			success: false,
			error: (error as Error).message
		});
	}
});

//Fetch an account by ID
router.get("/account/:id", async (req: Request, res: Response) => {
	try
	{
		const raw = req.params.id;
		const accountIdStr = Array.isArray(raw) ? raw[0] : raw ?? "";
		const accountId = parseInt(accountIdStr, 10);

		if (!accountIdStr || isNaN(accountId) || accountId <= 0)
		{
			return res.status(400).json({
				success: false,
				error: "Invalid account ID parameter."
			});
		}

		const account = await prisma.account.findUnique({
			where: {account_id: accountId}
		});

		if (!account)
		{
			return res.status(404).json({
				success: false,
				error: "Account not found"
			});
		}

		res.json({
			success: true,
			data: account
		});
	}
	catch (error)
	{
		res.status(500).json({
			success: false,
			error: (error as Error).message
		});
	}
});

//Delete an account by ID
router.delete("/account/:id", async (req: Request, res: Response) => {
	try
	{
		const raw = req.params.id;
		const accountIdStr = Array.isArray(raw) ? raw[0] : raw ?? "";
		const accountId = parseInt(accountIdStr, 10);
	
		if (!accountIdStr || isNaN(accountId) || accountId <= 0)
		{
			return res.status(400).json({
				success: false,
				error: "Invalid account ID parameter."
			});
		}

		const existingAccount = await prisma.account.findUnique({
		where: {account_id: accountId}
		});
	
		if (!existingAccount)
		{
			return res.status(404).json({
				success: false,
				error: "Account not found"
			});
		}

		await prisma.account.delete({
			where: {account_id: accountId}
		});

		res.json({
			success: true,
			message: "Account deleted successfully"
		});
	}
	catch (error)
	{
		res.status(500).json({
			success: false,
			error: (error as Error).message
		});
	}
});

//Get payment history for a specific acconut
router.get("/accounts/:id/payments", async (req: Request, res: Response) => {
	try
	{
		const raw = req.params.id;
		const accountIdStr = Array.isArray(raw) ? raw[0] : raw ?? "";
		const accountId = parseInt(accountIdStr, 10);
	
		if (!accountIdStr || isNaN(accountId) || accountId <= 0)
		{
			return res.status(400).json({
				success: false,
				error: "Invalid account ID parameter."
			});
		}

		const existingAccount = await prisma.account.findUnique({
		where: {account_id: accountId}
		});
	
		if (!existingAccount)
		{
			return res.status(404).json({
				success: false,
				error: "Account not found"
			});
		}

		const payments = await prisma.payment.findMany({
			where: { account_id: accountId },
			orderBy: { payment_date: "desc" }
		});

		res.json({
			success: true,
			count: payments.length,
			data: payments
		})
	}
	catch (error)
	{
		res.status(500).json({
			success: false,
			error: (error as Error).message
		});
	}
});

export default router;
