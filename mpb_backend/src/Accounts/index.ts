import { Router, Request, Response } from "express";
import { Payment, PrismaClient } from "@prisma/client";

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

//Making a payment (Deducts from arrears first then  interest then rates_taxes_due thenfrom whatever the user specified)
router.post("/makePayment", async(req:Request, res: Response)=>{

	try{

		const{account_id,amount,payment_method, payment_for}=req.body;

		if (!account_id || !amount || !payment_method|| !payment_for){

			return res.status(400).json({
				success: false,
				error: "Missing fields: account_id, amount, payment_method and/or payment_for"
			});
		}

		if(payment_for!=="water"&&payment_for!=="electricity"){
            return res.status(400).json({
                success: false,
                error: "payment_for must be either 'water' or 'electricity'"
            });
        }

		const result=await prisma.$transaction(async (tx)=>{

		 const account=await tx.account.findUnique({
				where:{
					account_id: account_id
				}
			});

			if(!account){
				throw new Error(`Account ${account_id} could not be found`);
			}

			let arrears=account.arrears?Number(account.arrears):0;
			let interest=account.interest?Number(account.interest):0;
			let rates=account.rates_taxes_due?Number(account.rates_taxes_due):0;
			let amountRemaining=Number(amount);
			let adjustments=account.adjustments?Number(account.adjustments):0;

			if(arrears>0){
                const deduction=Math.min(arrears, amountRemaining);
                arrears-=deduction;
                amountRemaining-=deduction;
            }

			 if(interest>0&&amountRemaining>0){
                const deduction=Math.min(interest, amountRemaining);
                interest-=deduction;
                amountRemaining-=deduction;
            }

			if(rates>0&&amountRemaining>0){
                const deduction=Math.min(rates, amountRemaining);
                rates-=deduction;
                amountRemaining-=deduction;
            }

			let water=account.water_due?Number(account.water_due):0;
			let electricity=account.electricity_due?Number(account.electricity_due):0;

			if(payment_for==="water"){

				if(water>0&&amountRemaining>0){
                	const deduction=Math.min(water, amountRemaining);
					water-=deduction;
					amountRemaining-=deduction;
            	}	

				//Applying remaining amount to electricity
				if(electricity>0&&amountRemaining>0){
					const deduction=Math.min(electricity, amountRemaining);
					electricity-=deduction;
					amountRemaining-=deduction;
           		}

			}else if(payment_for==="electricity"){

				if(electricity>0&&amountRemaining>0){
					const deduction=Math.min(electricity, amountRemaining);
					electricity-=deduction;
					amountRemaining-=deduction;
           		}

				//Applying remaining amount to water
				if(water>0&&amountRemaining>0){
                	const deduction=Math.min(water, amountRemaining);
					water-=deduction;
					amountRemaining-=deduction;
            	}	

			}

			if(adjustments>0&&amountRemaining>0){
                const deduction=Math.min(adjustments, amountRemaining);
                adjustments-=deduction;
                amountRemaining-=deduction;
            }

			const newBalance=(arrears+interest+rates+water+electricity+adjustments)-amountRemaining;

			const postAcc=await tx.account.update({
				where: { account_id: account_id},
				data:{ 
					arrears : arrears, 
					interest:interest,
					rates_taxes_due: rates,
					water_due: water,
					electricity_due:electricity,
					adjustments:adjustments,
					balance:newBalance,
					last_payment_date:new Date()
				}
			});

			const payment=await tx.payment.create({
				data:{
					account_id:account_id,
					amount:amount,
					payment_date: new Date(),
					payment_method:payment_method
				}
			});

			return payment
	
		});

			res.status(200).json({success:true, data: result});
		

	}catch(error){

		if(error instanceof Error && error.message.includes('could not be found')){
			return res.status(404).json({success:false, error: error.message
			});
		}

		res.status(500).json({success:false, error: (error as Error).message});
	}
});

export default router;
