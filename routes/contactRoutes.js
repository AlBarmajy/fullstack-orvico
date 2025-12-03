import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { LangMiddleware } from "../middleware/LangMiddleware.js";
import { getContactData, createContactData } from "../handlers/contactHandler.js";

const routes = Router();

// GET /api/contacts/getContactData - Get contact information
// http://localhost:8100/api/contacts/getContactData
routes.get(
    "/getContactData",
    LangMiddleware,
    asyncHandler(getContactData)
);

// POST /api/contacts/createContactData - Create new contact data
// http://localhost:8100/api/contacts/createContactData
routes.post(
    "/createContactData",
    LangMiddleware,
    asyncHandler(createContactData)
);

export default routes;

