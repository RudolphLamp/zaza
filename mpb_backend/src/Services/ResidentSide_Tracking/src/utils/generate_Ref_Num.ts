import { AppDataSource } from "../data-source";

//generates a random letter from a const string of the alphabet as a capital/non capital letters and numerical values from 0-9
function generate_random__letter(): string{
    const aplha = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    const pos= Math.floor(Math.random() * aplha.length);
    return aplha.charAt(pos);

}

// builds a string of 15 randomly selected
function generate_reference(): string{
    let toReturn: string ="";// have to init blank to concat??? why not just be blank automatically??

    for(let i:number = 0; i < 15; i++){// this is not my fav syntax, lwk making me mad

        toReturn+=generate_random__letter();
    }
    return toReturn
}

//checks to see if the reference already exists
async function reference_exist(val:string) : Promise<boolean>{

    const res = await AppDataSource.query(
        `SELECT * FROM faults WHERE ref_num = $1`,
        [val]
    )
    return res.length > 0;// returns true on a hit
}

//function generates unique reference number
export async function gen_unique_ref_num(): Promise<string>{ //returns a promise

    let ref = generate_reference();

    let exists = await reference_exist(ref);

    while (exists){
        ref = generate_reference();
        exists = await reference_exist(ref);
    }

    return ref; 

}

