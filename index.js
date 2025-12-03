import app from "./app.js";
import { connDB } from "./database/database.js";
import dotenv from "dotenv";
import { defAdmin, defcontacter, defCustomer, defWorker } from "./handlers/defusersHandler.js";
import { defCategories, defService, defManyServices } from "./handlers/mainCategoriesHandler.js";
// import { customerLogin } from "./handlers/authHandler.js";
dotenv.config();

const PORT = process.env.PORT; 
const startServer = async () =>{
    try{
        await connDB();
        //defualt user
        await defCustomer();
        await defAdmin();
        await defWorker();
        //default categories
        await defCategories();
        //default contactdata
        await defcontacter();
        //default service
        await defService();
        //default many services for testing
        // await defManyServices();

        //run express
        app.listen(PORT,() => {
            console.log(`server running on http://localhost:${PORT}`);
        })
    }
    catch (e){
    console.log("🚀 ~ startServer ~ error:", e)
    }
}



startServer();