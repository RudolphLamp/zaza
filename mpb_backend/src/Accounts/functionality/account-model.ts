export default class Account {
    
    account_id : number;
    user_id : number;
    property_address : string;
    account_number : string;
    balance : number;
    due_date : Date;
    last_payment_date : Date;
    created_at : Date;


    constructor(data : any){
        this.account_id = data.account_id;
        this.user_id = data.user_id;
        this.property_address = data.property_address;
        this.account_number = data.account_number;
        this.balance = data.balance;
        this.due_date = data.due_date;
        this.last_payment_date = data.last_payment_date;
        this.created_at = data.created_at;
    }
};