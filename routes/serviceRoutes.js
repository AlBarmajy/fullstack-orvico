import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { LangMiddleware } from "../middleware/LangMiddleware.js";
import { UserAuth } from "../middleware/UserAuthMiddleware.js";
import { uploadServiceImage } from "../middleware/uploadServiceImage.js";
import { createService, getAllServices, getServiceByIdOrTitle, deleteService, customerDeleteService, sendOffer, getServicesCount, getAllBookServices, deleteOfferById, acceptOffer, initiateDoneService, completeDoneService, submitReview} from "../handlers/serviceHandler.js";
// import { createService, getAllServices, getServiceByIdOrTitle, deleteService, sendOffer, createManyServices } from "../handlers/serviceHandler.js";

const routes = Router();

// GET /api/services/getAllServices - Get all services
// http://localhost:8100/api/services/getAllServices
routes.get(
    "/getAllServices",
    LangMiddleware,
    UserAuth,                     // validates token and sets req.customerId
    asyncHandler(getAllServices)
);

// GET /api/services/getServicesCount - Get number of services
// http://localhost:8100/api/services/getServicesCount
routes.get(
    "/getServicesCount",
    LangMiddleware,
    asyncHandler(getServicesCount)
);

// GET /api/services/getService/:idOrTitle - Get single service by id (number) or title (string)
// http://localhost:8100/api/services/getService/1
// http://localhost:8100/api/services/getService/MyServiceTitle
routes.get(
    "/getService/:idOrTitle",
    LangMiddleware,
    UserAuth,
    asyncHandler(getServiceByIdOrTitle)
);

// POST /api/services/createService - Create new service
// http://Localhost:8100/api/services/createService
routes.post(
    "/createService",
    LangMiddleware,
    UserAuth,                     // validates token and sets req.customerId
    uploadServiceImage,          // handles file upload: field name "image"
    asyncHandler(createService)  // creates service with user info
);

// // POST /api/services/createManyServices - Create multiple services at once
// // http://Localhost:8100/api/services/createManyServices
// routes.post(
//     "/createManyServices",
//     LangMiddleware,
//     UserAuth,                     // validates token and sets req.userId and req.userType
//     asyncHandler(createManyServices)  // creates multiple services with user info
// );

// DELETE /api/services/deleteService/:serviceId - Delete service (soft delete) - Admin only
// http://localhost:8100/api/services/deleteService/1
routes.delete(
    "/deleteService/:serviceId",
    LangMiddleware,
    UserAuth,                     // validates token and sets req.userId and req.userType
    asyncHandler(deleteService)  // deletes service (sets deletedStatus to true) - Admin only
);

// DELETE /api/services/customerDeleteService/:serviceId - Delete service by customer (soft delete)
// http://localhost:8100/api/services/customerDeleteService/1
routes.delete(
    "/customerDeleteService/:serviceId",
    LangMiddleware,
    UserAuth,                     // validates token and sets req.userId and req.userType
    asyncHandler(customerDeleteService)  // deletes service (sets deletedStatus to true) - Customer only, must own the service
);

// POST /api/services/sendOffer/:serviceId - Send offer from worker to customer service
// http://localhost:8100/api/services/sendOffer/1
routes.post(
    "/sendOffer/:serviceId",
    LangMiddleware,
    UserAuth,                     // validates token and sets req.userId and req.userType
    asyncHandler(sendOffer)       // sends offer from worker to service
);

// GET /api/services/getAllBookServices - Get all book services (offers)
// http://localhost:8100/api/services/getAllBookServices
routes.get(
    "/getAllBookServices",
    LangMiddleware,
    UserAuth,                     // validates token and sets req.userId and req.userType
    asyncHandler(getAllBookServices)  // gets all book services
);

// DELETE /api/services/deleteOffer/:id - Delete offer by ID (soft delete)
// http://localhost:8100/api/services/deleteOffer/507f1f77bcf86cd799439011
routes.delete(
    "/deleteOffer/:id",
    LangMiddleware,
    UserAuth,                     // validates token and sets req.userId and req.userType
    asyncHandler(deleteOfferById)  // deletes offer (sets deletedStatus to true)
);

// POST /api/services/acceptOffer/:offerId - Accept an offer for a service
// http://localhost:8100/api/services/acceptOffer/507f1f77bcf86cd799439011
routes.post(
    "/acceptOffer/:offerId",
    LangMiddleware,
    UserAuth,                     // validates token and sets req.userId and req.userType
    asyncHandler(acceptOffer)     // accepts offer and changes service status to InProgress
);

// POST /api/services/initiateDoneService/:serviceId - Initiate done service process (send OTP to customer)
// http://localhost:8100/api/services/initiateDoneService/1
routes.post(
    "/initiateDoneService/:serviceId",
    LangMiddleware,
    UserAuth,                     // validates token and sets req.userId and req.userType
    asyncHandler(initiateDoneService)  // sends OTP to customer email
);

// POST /api/services/completeDoneService/:serviceId - Complete done service (submit form with OTP)
// http://localhost:8100/api/services/completeDoneService/1
routes.post(
    "/completeDoneService/:serviceId",
    LangMiddleware,
    UserAuth,                     // validates token and sets req.userId and req.userType
    asyncHandler(completeDoneService)  // completes service with OTP validation
);

// POST /api/services/submitReview/:serviceId - Submit review for completed service
// http://localhost:8100/api/services/submitReview/1
routes.post(
    "/submitReview/:serviceId",
    LangMiddleware,
    UserAuth,                     // validates token and sets req.userId and req.userType
    asyncHandler(submitReview)   // submits review (rating 1-5 and comment) from customer to worker
);

export default routes;

