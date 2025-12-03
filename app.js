import express from "express";
import routes from "./routes/routes.js";
import cors from "cors";
import path from "node:path"
import { handleError } from "./middleware/errorHandle.js";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";

const app = express();

app.use(cors({
    origin:"*",
    methods: ['get', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    alloweHeaders: ['Content-Type, Authorization','Accept-Language'],
}));

//default directory
app.use('/api/uploads',express.static(path.join(process.cwd(), 'uploads')))

//swagger link
app.use('/api-docs', swaggerUi.serve , swaggerUi.setup(swaggerSpec));

app.set('trust proxy', true);
app.use(express.json({
    strict: true ,  // Allow empty bodies for routes that don't need JSON
}));

app.use('/api', routes );

//error handler 
app.use(handleError);
export default app 