export default class Payment {
    
    payment_id : number;
    account_id: number;
    amount : number;
    payment_date : Date;
    payment_method : string;
    status : string;
    reciept_number : number;

    constructor(data : any) {
        this.payment_id = data.payment_id;
        this.account_id = data.account_id;
        this.amount = data.amount;
        this.payment_date = data.payment_date;
        this.payment_method = data.payment_method;
        this.status = data.status;
        this.reciept_number = data.reciept_number;
    }
}