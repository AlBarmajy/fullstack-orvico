import { Category } from "../models/Categories.js";
import { sendResponse } from "../utils/helper.js";
import { validateFields } from "../utils/validate.js";

// Get all categories (only active and not deleted)
export async function getAllCategories(req, res) {
    try {
        const categories = await Category.find({
            activeStatus: true,
            deletedStatus: false
        }).sort({ categoryId: 1 });

        if (categories.length === 0) {
            return sendResponse(res, 404, false, "No categories found", []);
        }

        return sendResponse(res, 200, true, "Categories retrieved successfully", categories);
    } catch (error) {
        return sendResponse(res, 500, false, "Error retrieving categories", []);
    }
}

// Get category by ID
export async function getCategoryById(req, res) {
    const { id } = req.params;
    
    if (!id) {
        return sendResponse(res, 400, false, "Category ID is required");
    }

    try {
        // Try to parse as number for categoryId
        const categoryIdNum = parseInt(id);
        const isNumber = !isNaN(categoryIdNum) && isFinite(categoryIdNum);
        
        // Check if it's a valid MongoDB ObjectId format (24 hex characters)
        const mongoose = (await import("mongoose")).default;
        const isValidObjectId = mongoose.Types.ObjectId.isValid(id) && id.length === 24;
        
        // Build search query
        const searchQuery = {
            deletedStatus: { $ne: true } // Exclude only if explicitly true
        };
        
        if (isNumber) {
            // If it's a valid number, search by categoryId only
            searchQuery.categoryId = categoryIdNum;
        } else if (isValidObjectId) {
            // If it's a valid MongoDB ObjectId, search by _id
            searchQuery._id = id;
        } else {
            // Invalid format
            return sendResponse(res, 400, false, "Invalid category ID format. Use a number (categoryId) or MongoDB ObjectId");
        }
        
        const category = await Category.findOne(searchQuery);

        if (!category) {
            return sendResponse(res, 404, false, "Category not found");
        }

        return sendResponse(res, 200, true, "Category retrieved successfully", category);
    } catch (error) {
        console.log("🚀 ~ getCategoryById ~ error:", error);
        return sendResponse(res, 500, false, `Error retrieving category: ${error.message}`, []);
    }
}

// Create new category with uploaded image
export async function createCategory(req, res) {
    const requiredKeys = ['categoryId', 'categoryName'];
    const validFailed = validateFields(requiredKeys, req.body);

    if (!validFailed.valid) {
        return sendResponse(
            res,
            400,
            false,
            `missing or empty fields: ${(validFailed.missing).join(", ")}`
        );
    }

    if (!req.file) {
        return sendResponse(res, 400, false, "categoryImage file is required");
    }

    const { categoryId, categoryName } = req.body;

    // This is the URL/path that frontend can use to access the image
    const imageUrl = `/api/uploads/categories/${req.file.filename}`;

    const existing = await Category.findOne({ $or: [{ categoryId }, { categoryName }] });
    if (existing) {
        return sendResponse(res, 409, false, "category with same id or name already exists");
    }

    const category = await Category.create({
        categoryId,
        categoryName,
        categoryImage: imageUrl,
    });

    return sendResponse(res, 201, true, "category created successfully", category);
}
