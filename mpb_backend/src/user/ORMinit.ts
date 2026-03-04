import { AppDataSource } from "./data-source";

export const initORM = async () => {
    try{
        await AppDataSource.initialize();
        console.log("Data Source has been initialised");
        return AppDataSource;
    }
    catch(error){
        console.error(error);
    }

};

export { AppDataSource } from "./data-source";