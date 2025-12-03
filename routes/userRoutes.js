import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { UserAuth } from "../middleware/UserAuthMiddleware.js";
import { LangMiddleware } from "../middleware/LangMiddleware.js";
import { 
    getAllCustomers, 
    getAllWorkers, 
    getCustomerById, 
    getCustomerByUsername,
    getWorkerById,
    getWorkerByUsername,
    getAdminById,
    getAdminByUsername,
    deleteCustomerById,
    deleteWorkerById
} from "../handlers/authHandler.js";

const routes = Router();

// GET /api/users/getAllCustomers - Get all customers
// http://localhost:8100/api/users/getAllCustomers
routes.get(
    "/getAllCustomers",
    LangMiddleware,
    UserAuth,
    asyncHandler(getAllCustomers)
);

// GET /api/users/getAllWorkers - Get all workers
// http://localhost:8100/api/users/getAllWorkers
routes.get(
    "/getAllWorkers",
    LangMiddleware,
    UserAuth,
    asyncHandler(getAllWorkers)
);

// GET /api/users/getCustomerById/:id - Get customer by ID
// http://localhost:8100/api/users/getCustomerById/:id
routes.get(
    "/getCustomerById/:id",
    LangMiddleware,
    UserAuth,
    asyncHandler(getCustomerById)
);

// GET /api/users/getCustomerByUsername/:userName - Get customer by username
// http://localhost:8100/api/users/getCustomerByUsername/:userName
routes.get(
    "/getCustomerByUsername/:userName",
    LangMiddleware,
    UserAuth,
    asyncHandler(getCustomerByUsername)
);

// GET /api/users/getWorkerById/:id - Get worker by ID
// http://localhost:8100/api/users/getWorkerById/:id
routes.get(
    "/getWorkerById/:id",
    LangMiddleware,
    UserAuth,
    asyncHandler(getWorkerById)
);

// GET /api/users/getWorkerByUsername/:userName - Get worker by username
// http://localhost:8100/api/users/getWorkerByUsername/:userName
routes.get(
    "/getWorkerByUsername/:userName",
    LangMiddleware,
    UserAuth,
    asyncHandler(getWorkerByUsername)
);

// GET /api/users/getAdminById/:id - Get admin by ID
// http://localhost:8100/api/users/getAdminById/:id
routes.get(
    "/getAdminById/:id",
    LangMiddleware,
    UserAuth,
    asyncHandler(getAdminById)
);

// GET /api/users/getAdminByUsername/:userName - Get admin by username
// http://localhost:8100/api/users/getAdminByUsername/:userName
routes.get(
    "/getAdminByUsername/:userName",
    LangMiddleware,
    UserAuth,
    asyncHandler(getAdminByUsername)
);

// DELETE /api/users/deleteCustomer/:id - Delete customer account by ID (Admin only)
// http://localhost:8100/api/users/deleteCustomer/1
routes.delete(
    "/deleteCustomer/:id",
    LangMiddleware,
    UserAuth,
    asyncHandler(deleteCustomerById)
);

// DELETE /api/users/deleteWorker/:id - Delete worker account by ID (Admin only)
// http://localhost:8100/api/users/deleteWorker/1
routes.delete(
    "/deleteWorker/:id",
    LangMiddleware,
    UserAuth,
    asyncHandler(deleteWorkerById)
);

// routes.get('/show', UserAuth, LangMiddleware, asyncHandler());


export default routes