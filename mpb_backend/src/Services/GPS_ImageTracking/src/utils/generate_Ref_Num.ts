 import { AppDataSource } from "../data-source"

function generate_random__letter(): string {
    const aplha = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
    const pos = Math.floor(Math.random() * aplha.length)
    return aplha.charAt(pos)
}

function generate_reference(): string {
    let toReturn: string = ""
    for (let i: number = 0; i < 15; i++) {
        toReturn += generate_random__letter()
    }
    return toReturn
}

async function reference_exist(val: string): Promise<boolean> {
    const res = await AppDataSource.query(
        `SELECT * FROM faults WHERE ref_num = $1`,
        [val]
    )
    return res.length > 0
}

export async function gen_unique_ref_num(): Promise<string> {
    let ref = generate_reference()
    let exists = await reference_exist(ref)
    while (exists) {
        ref = generate_reference()
        exists = await reference_exist(ref)
    }
    return ref
} 