import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { LangMiddleware } from "../middleware/LangMiddleware.js";
import { uploadCategoryImage } from "../middleware/uploadCategoryImage.js";
import { createCategory, getAllCategories, getCategoryById } from "../handlers/creatCategoriesHandler.js";

const routes = Router();

// GET /api/categories - Get all categories
//http://Localhost:8100/api/categories/getAllCategories
routes.get(
    "/getAllCategories",
    LangMiddleware,
    asyncHandler(getAllCategories)
);
//==============================================

// GET /api/categories/:id - Get category by ID
//http://Localhost:8100/api/categories/getCategoryById/:id
routes.get(
    "/getCategoryById/:id",
    LangMiddleware,
    asyncHandler(getCategoryById)
);


// POST /api/categories/addCategory - Create new category
// routes.post(
//     "/addCategory",
//     LangMiddleware,
//     uploadCategoryImage,          // handles file upload: field name "categoryImage"
//     asyncHandler(createCategory)  // uses req.file and saves path in DB
// );

export default routes;


