import { sendResponse } from "../utils/helper.js";
import jwt  from "jsonwebtoken";
import dotenv from "dotenv";
import { Customer } from "../models/Customers.js";
import { Worker } from "../models/Workers.js";
import { Admin } from "../models/Admins.js";
dotenv.config();

export async function UserAuth (req, res, next) {
    // Try different header formats
    const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    
    if (!authHeader) {
        return sendResponse(res, 400, false, "missing token")
    }
    
    // Extract token - handle both "Bearer <token>" and just "<token>"
    let token;
    if (authHeader.startsWith('Bearer ') || authHeader.startsWith('bearer ')) {
        token = authHeader.split(' ')[1];
    } else {
        token = authHeader; // If no Bearer prefix, use the whole value
    }
    
    if (!token) {
        return sendResponse(res, 400, false, "missing token")
    }
    
    try{
        const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);
        const userId = decode.customerID; // This could be customerId, workerId, or adminId
        
        // Search all three models and find which one has a matching token
        // This handles cases where customerId, workerId, and adminId might have the same numeric value
        
        // Check Customer
        let user = await Customer.findOne({ customerId: userId, deletedStatus: { $ne: true } });
        if (user && user.token === token) {
            req.customerId = userId; // For backward compatibility
            req.userId = userId; // Generic user ID
            req.userType = "customer";
            next();
            return;
        }
        
        // Check Worker
        user = await Worker.findOne({ workerId: userId, deletedStatus: { $ne: true } });
        if (user && user.token === token) {
            req.customerId = userId; // For backward compatibility (could be workerId or adminId)
            req.userId = userId; // Generic user ID
            req.userType = "worker";
            next();
            return;
        }
        
        // Check Admin
        user = await Admin.findOne({ adminId: userId, deletedStatus: { $ne: true } });
        if (user && user.token === token) {
            req.customerId = userId; // For backward compatibility (could be workerId or adminId)
            req.userId = userId; // Generic user ID
            req.userType = "admin";
            next();
            return;
        }
        
        // If we found a user but token doesn't match, or no user found
        const foundCustomer = await Customer.findOne({ customerId: userId, deletedStatus: { $ne: true } });
        const foundWorker = await Worker.findOne({ workerId: userId, deletedStatus: { $ne: true } });
        const foundAdmin = await Admin.findOne({ adminId: userId, deletedStatus: { $ne: true } });
        
        if (foundCustomer || foundWorker || foundAdmin) {
            // User exists but token doesn't match
            return sendResponse(res, 401, false, "Token has been invalidated. Please login again.");
        }
        
        return sendResponse(res, 401, false, "User not found or token invalid");
    }
    catch(e){
        // Handle specific JWT errors
        if (e.name === 'TokenExpiredError') {
            return sendResponse(res, 401, false, "Token has expired. Please login again.");
        }
        if (e.name === 'JsonWebTokenError') {
            return sendResponse(res, 401, false, "Invalid token format");
        }
        return sendResponse(res, 401, false, "Invalid or expired token")
    }
}