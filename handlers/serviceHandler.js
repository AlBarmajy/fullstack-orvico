import mongoose from "mongoose";
import { Service } from "../models/Services.js";
import { Customer } from "../models/Customers.js";
import { Worker } from "../models/Workers.js";
import { Admin } from "../models/Admins.js";
import { BookService } from "../models/BookService.js";
import { DoneService } from "../models/DoneService.js";
import { sendResponse, generateOTP } from "../utils/helper.js";
import { validateFields } from "../utils/validate.js";
import { sendOTPEmail } from "../utils/email.js";

// Get user info from userId (set by UserAuth middleware)
async function getUserInfo(userId) {
    // Try to find in Customer
    
    let user = await Customer.findOne({ customerId: userId, deletedStatus: { $ne: true } });
    if (user) {
        return {
            id: user.customerId,
            name: user.userName,  // Use userName instead of fullName
            phone: user.phone,
            address: user.address,
            userType: "customer"
        };
    }
    
    // Try to find in Worker
    user = await Worker.findOne({ workerId: userId, deletedStatus: { $ne: true } });
    if (user) {
        return {
            id: user.workerId,
            name: user.userName,  // Use userName instead of fullName
            phone: user.phone,
            address: user.address,
            userType: "worker"
        };
    }
    
    // Try to find in Admin
    user = await Admin.findOne({ adminId: userId, deletedStatus: { $ne: true } });
    if (user) {
        return {
            id: user.adminId,
            name: user.userName,  // Use userName instead of fullName
            phone: user.phone,
            address: "",
            userType: "admin"
        };
    }
    
    return null;
}

// Create new service
export async function createService(req, res) {
    // Get userId from middleware (UserAuth sets req.customerId)
    const userId = req.customerId;
    if (!userId) {
        return sendResponse(res, 401, false, "User ID not found in request");
    }
    
    // Get user info from database
    const userInfo = await getUserInfo(userId);
    if (!userInfo) {
        return sendResponse(res, 404, false, "User not found");
    }
    
    // Only customers can create services
    if (userInfo.userType !== "customer") {
        return sendResponse(res, 403, false, "Only customers can create services. Workers and admins are not allowed.");
    }
    
    // Validate required fields
    const requiredKeys = [
        'title',
        'description',
        'serviceAddress',
        'servicecity',
        'typeOfPlace',
        'categoryOfService',
        'PreferredDate',
        'budget'
    ];
    
    const validFailed = validateFields(requiredKeys, req.body);
    if (!validFailed.valid) {
        return sendResponse(
            res,
            400,
            false,
            `missing or empty fields: ${(validFailed.missing).join(", ")}`
        );
    }
    
    // Check if image is uploaded
    if (!req.file) {
        console.log("🚀 ~ createService ~ req.file:", req.file);
        console.log("🚀 ~ createService ~ req.files:", req.files);
        console.log("🚀 ~ createService ~ req.body:", req.body);
        return sendResponse(res, 400, false, "Service image is required. Make sure the field name is 'image' and type is 'File' in Postman");
    }
    
    const {
        title,
        description,
        about,
        serviceAddress,
        servicecity,
        typeOfPlace,
        categoryOfService,
        PreferredDate,
        budget,
        values
    } = req.body;
    
    // Get the next serviceId
    const lastService = await Service.findOne().sort({ serviceId: -1 });
    const nextServiceId = lastService ? lastService.serviceId + 1 : 1;
    
    // Image URL path
    const imageUrl = `/api/uploads/services/${req.file.filename}`;
    
    // Check if service title already exists
    const existing = await Service.findOne({ serviceTitle: title });
    if (existing) {
        return sendResponse(res, 409, false, "Service with this title already exists");
    }
    
    // Create service
    const service = await Service.create({
        serviceId: nextServiceId,
        serviceTitle: title,
        serviceDetails: description,
        serviceAbout: about || "",
        serviceImage: imageUrl,
        puplisherId: userInfo.id,
        puplisherName: userInfo.name,
        clintPhone: userInfo.phone,
        clintAddress: userInfo.address || "",
        serviceAddress,
        servicecity,
        typeOfPlace,
        categoryOfService,
        PreferredDate,
        budget: parseFloat(budget),
        bookedDetails: values ? (Array.isArray(values) ? values : [values]) : [],
        activeStatus: true,
        deletedStatus: false,
    });
    
    // Add service to customer's serviceHistory if user is a customer
    if (userInfo.userType === "customer") {
        try {
            await Customer.updateOne(
                { customerId: userInfo.id },
                { $push: { serviceHistory: service } } // Add serviceId to serviceHistory
            );
        } catch (error) {
            console.log("🚀 ~ createService ~ Error updating serviceHistory:", error);
            // Continue even if serviceHistory update fails
        }
    }
    
    return sendResponse(res, 201, true, "Service created successfully", service);
}

// Get all services (only active and not deleted)
export async function getAllServices(req, res) {
    try {
        const services = await Service.find({
            activeStatus: true,
            deletedStatus: false
        }).sort({ serviceId: 1 }); // Sort by serviceId descending (newest first)

        const count = services.length;

        if (services.length === 0) {
            return sendResponse(res, 404, false, "No services found", { services: [], count: 0 });
        }

        return sendResponse(res, 200, true, "Services retrieved successfully", services );
    } catch (error) {
        console.log("🚀 ~ getAllServices ~ error:", error);
        return sendResponse(res, 500, false, "Error retrieving services", []);
    }
}

export async function getServicesCount(req, res) {
    try {
        const servicesNumber = await Service.countDocuments({
            activeStatus: true,
            deletedStatus: false
        });
        return sendResponse(res, 200, true, "Services number retrieved successfully", servicesNumber);
    }
    catch (error) {
        console.log("🚀 ~ getServicesNumber ~ error:", error);
        return sendResponse(res, 500, false, "Error retrieving services number", 0);
    }
}

// Get single service by id or title
export async function getServiceByIdOrTitle(req, res) {
    const { idOrTitle } = req.params;

    if (!idOrTitle || (typeof idOrTitle === "string" && idOrTitle.trim() === "")) {
        return sendResponse(res, 400, false, "Service id or title is required", []);
    }

    try {
        // Try to treat as number (serviceId)
        const numericId = parseInt(idOrTitle, 10);
        const isNumeric = !isNaN(numericId) && isFinite(numericId);

        let query = {
            activeStatus: true,
            deletedStatus: false,
        };

        if (isNumeric) {
            // If clearly a number, search by serviceId
            query.serviceId = numericId;
        } else {
            // Otherwise, search by serviceTitle (exact match)
            query.serviceTitle = idOrTitle;
        }

        const service = await Service.findOne(query);

        if (!service) {
            return sendResponse(res, 404, false, "Service not found", []);
        }

        return sendResponse(res, 200, true, "Service retrieved successfully", service);
    } catch (error) {
        console.log("🚀 ~ getServiceByIdOrTitle ~ error:", error);
        return sendResponse(res, 500, false, "Error retrieving service", []);
    }
}

// Delete service (soft delete - set deletedStatus to true)
export async function deleteService(req, res) {
    // Get userId and userType from middleware
    const userId = req.userId || req.customerId;
    const userType = req.userType;
    
    if (!userId || !userType) {
        return sendResponse(res, 401, false, "User not authenticated");
    }
    
    const { serviceId } = req.params;
    
    if (!serviceId) {
        return sendResponse(res, 400, false, "Service ID is required");
    }
    
    try {
        // Parse serviceId to number
        const numericServiceId = parseInt(serviceId, 10);
        if (isNaN(numericServiceId) || !isFinite(numericServiceId)) {
            return sendResponse(res, 400, false, "Invalid service ID format");
        }
        
        // Find the service
        const service = await Service.findOne({ 
            serviceId: numericServiceId,
            deletedStatus: false 
        });
        
        if (!service) {
            return sendResponse(res, 404, false, "Service not found or already deleted");
        }
        
        // Check permissions: only admins can delete services
        if (userType !== "admin") {
            return sendResponse(res, 403, false, "Only admins can delete services");
        }
        
        // Update deletedStatus to true
        const updateResult = await Service.updateOne(
            { serviceId: numericServiceId },
            { $set: { deletedStatus: true } }
        );
        
        if (updateResult.matchedCount === 0) {
            return sendResponse(res, 404, false, "Service not found");
        }
        
        return sendResponse(res, 200, true, "Service deleted successfully");
    } catch (error) {
        console.log("🚀 ~ deleteService ~ error:", error);
        return sendResponse(res, 500, false, "Error deleting service");
    }
}

// Delete service by customer (soft delete - set deletedStatus to true)
// Only the customer who owns the service can delete it
export async function customerDeleteService(req, res) {
    // Get userId and userType from middleware
    const userId = req.userId || req.customerId;
    const userType = req.userType;
    
    if (!userId || !userType) {
        return sendResponse(res, 401, false, "User not authenticated");
    }
    
    const { serviceId } = req.params;
    
    if (!serviceId) {
        return sendResponse(res, 400, false, "Service ID is required");
    }
    
    try {
        // Parse serviceId to number
        const numericServiceId = parseInt(serviceId, 10);
        if (isNaN(numericServiceId) || !isFinite(numericServiceId)) {
            return sendResponse(res, 400, false, "Invalid service ID format");
        }
        
        // Find the service
        const service = await Service.findOne({ 
            serviceId: numericServiceId,
            deletedStatus: false 
        });
        
        if (!service) {
            return sendResponse(res, 404, false, "Service not found or already deleted");
        }
        
        // Check permissions: only customers can delete their own services
        if (userType !== "customer") {
            return sendResponse(res, 403, false, "Only customers can delete their own services");
        }
        
        // Check if the customer owns this service
        if (service.puplisherId !== userId) {
            return sendResponse(res, 403, false, "You are not authorized to delete this service. Only the customer who created this service can delete it.");
        }
        
        // Update deletedStatus to true
        const updateResult = await Service.updateOne(
            { serviceId: numericServiceId },
            { $set: { deletedStatus: true } }
        );
        
        if (updateResult.matchedCount === 0) {
            return sendResponse(res, 404, false, "Service not found");
        }
        
        return sendResponse(res, 200, true, "Service deleted successfully");
    } catch (error) {
        console.log("🚀 ~ customerDeleteService ~ error:", error);
        return sendResponse(res, 500, false, "Error deleting service");
    }
}

// Send offer from worker to customer service
export async function sendOffer(req, res) {
    // Verify token validation from middleware
    if (!req.userId || !req.userType) {
        return sendResponse(res, 401, false, "Invalid or missing authentication token. Please login again.");
    }

    // Only workers can send offers
    if (req.userType !== "worker") {
        return sendResponse(res, 403, false, "Only workers can send offers to services.");
    }

    
    // Validate required fields
    const requiredKeys = ['startingPrice','comingdate'];
    const validFailed = validateFields(requiredKeys, req.body);
    if (!validFailed.valid) {
        return sendResponse(
            res,
            400,
            false,
            `missing or empty fields: ${(validFailed.missing).join(", ")}`
        );
    }
    
    const { serviceId } = req.params;
    const { startingPrice, comingdate , noteToClient } = req.body;

    // Validate serviceId format
    const numericServiceId = parseInt(serviceId, 10);
    const isValidNumericId = !isNaN(numericServiceId) && isFinite(numericServiceId);

    if (!isValidNumericId) {
        return sendResponse(res, 400, false, "Invalid service ID format. Must be a number.");
    }

    // Validate startingPrice is a number
    const price = parseFloat(startingPrice);
    if (isNaN(price) || price <= 0) {
        return sendResponse(res, 400, false, "Starting price must be a positive number.");
    }

    try {
        // Find the service
        const service = await Service.findOne({
            serviceId: numericServiceId,
            deletedStatus: { $ne: true },
            activeStatus: true
        });

        if (!service) {
            return sendResponse(res, 404, false, "Service not found or is inactive.");
        }

        // Check if service is still open (not in progress or done)
        if (service.doneStatus !== "Open") {
            return sendResponse(res, 400, false, `Cannot send offer. Service status is: ${service.doneStatus}`);
        }

        // Get worker information
        const worker = await Worker.findOne({
            workerId: req.userId,
            deletedStatus: { $ne: true },
            activeStatus: true
        });

        if (!worker) {
            return sendResponse(res, 404, false, "Worker not found or is inactive.");
        }

        // Check if worker has already sent an offer for this service in Service's bookedDetails
        const existingOffer = service.bookedDetails.find(
            offer => offer.workerId === req.userId
        );

        if (existingOffer) {
            return sendResponse(res, 409, false, "You have already sent an offer for this service.");
        }

        // Check if worker has already sent an offer for this service in BookService collection
        const existingBookService = await BookService.findOne({
            serviceId: numericServiceId,
            bookerId: req.userId,
            deletedStatus: { $ne: true }
        });

        if (existingBookService) {
            return sendResponse(res, 409, false, "You have already sent an offer for this service.");
        }

        // Convert comingdate string to Date object
        const comingDateObj = new Date(comingdate);
        if (isNaN(comingDateObj.getTime())) {
            return sendResponse(res, 400, false, "Invalid date format for comingdate.");
        }

        // Create offer object for Service's bookedDetails
        const offer = {
            workerId: worker.workerId,
            workerName: worker.fullName,
            workerPhone: worker.phone,
            workerAddress: worker.address,
            startingPrice: price,
            comingdate: comingdate,
            notesToClient: noteToClient ? noteToClient.trim() : "",
            bookingDate: new Date(),
            acceptStatus: false,
            activeStatus: true,
            deletedStatus: false
        };

        // Add offer to service's bookedDetails
        await Service.updateOne(
            { serviceId: numericServiceId },
            { $push: { bookedDetails: offer } }
        );

        // Create BookService document to store the offer
        const bookService = await BookService.create({
            serviceId: numericServiceId,
            bookerId: worker.workerId,
            bookerName: worker.fullName,
            bookerPhone: worker.phone,
            bookerAddress: worker.address,
            comingDate: comingDateObj,
            startingPrice: price,
            notesToClient: noteToClient ? noteToClient.trim() : "",
            bookingDate: new Date(),
            acceptStatus: false,
            activeStatus: true,
            deletedStatus: false
        });

        // Add offer to worker's workerOffers array (include serviceId for identification)
        const workerOffer = {
            ...offer,
            serviceId: numericServiceId
        };
        await Worker.updateOne(
            { workerId: req.userId },
            { $push: { workerOffers: workerOffer } }
        );

        return sendResponse(res, 201, true, "Offer sent successfully", offer);
    } catch (error) {
        console.log("🚀 ~ sendOffer ~ error:", error);
        return sendResponse(res, 500, false, `Error sending offer: ${error.message}`);
    }
}

// Get all BookService data (only active and not deleted)
export async function getAllBookServices(req, res) {
    try {
        const bookServices = await BookService.find({
            activeStatus: true,
            deletedStatus: false
        }).sort({ bookingDate: 1 }); // Sort by bookingDate descending (newest first)

        if (bookServices.length === 0) {
            return sendResponse(res, 404, false, "No book services found",[]);
        }

        return sendResponse(res, 200, true, "Book services retrieved successfully", bookServices);
    } catch (error) {
        console.log("🚀 ~ getAllBookServices ~ error:", error);
        return sendResponse(res, 500, false, "Error retrieving book services", []);
    }
}

// Delete offer by ID (soft delete - set deletedStatus to true)
export async function deleteOfferById(req, res) {
    // Get userId and userType from middleware
    const userId = req.userId || req.customerId;
    const userType = req.userType;
    
    if (!userId || !userType) {
        return sendResponse(res, 401, false, "User not authenticated");
    }
    
    const { id } = req.params;
    
    if (!id) {
        return sendResponse(res, 400, false, "Offer ID is required");
    }
    
    try {
        // Validate MongoDB ObjectId
        const isValidObjectId = mongoose.Types.ObjectId.isValid(id);
        
        if (!isValidObjectId) {
            return sendResponse(res, 400, false, "Invalid offer ID format. Must be a valid MongoDB ObjectId");
        }
        
        // Find the book service offer
        const bookService = await BookService.findOne({ 
            _id: id,
            deletedStatus: false 
        });
        
        if (!bookService) {
            return sendResponse(res, 404, false, "Offer not found or already deleted");
        }
        
        // Check permissions: only the worker who created the offer or admin can delete it
        if (userType !== "admin" && bookService.bookerId !== userId) {
            return sendResponse(res, 403, false, "You are not authorized to delete this offer. Only the worker who created it or an admin can delete it.");
        }
        
        // Update deletedStatus to true (soft delete)
        const updateResult = await BookService.updateOne(
            { _id: id },
            { $set: { deletedStatus: true } }
        );
        
        if (updateResult.matchedCount === 0) {
            return sendResponse(res, 404, false, "Offer not found");
        }
        
        // Set deletedStatus to true in Service's bookedDetails array
        try {
            await Service.updateOne(
                { serviceId: bookService.serviceId },
                { $set: { "bookedDetails.$[elem].deletedStatus": true } },
                { arrayFilters: [{ "elem.workerId": bookService.bookerId }] }
            );
        } catch (error) {
            console.log("🚀 ~ deleteOfferById ~ Error updating Service bookedDetails:", error);
            // Continue even if this update fails
        }
        
        // Set deletedStatus to true in worker's workerOffers array
        try {
            await Worker.updateOne(
                { workerId: bookService.bookerId },
                { $set: { "workerOffers.$[elem].deletedStatus": true } },
                { arrayFilters: [{ "elem.serviceId": bookService.serviceId }] }
            );
        } catch (error) {
            console.log("🚀 ~ deleteOfferById ~ Error updating Worker workerOffers:", error);
            // Continue even if this update fails
        }
        
        return sendResponse(res, 200, true, "Offer deleted successfully");
    } catch (error) {
        console.log("🚀 ~ deleteOfferById ~ error:", error);
        return sendResponse(res, 500, false, `Error deleting offer: ${error.message}`);
    }
}

// Accept an offer for a service
export async function acceptOffer(req, res) {
    // Get userId and userType from middleware
    const userId = req.userId || req.customerId;
    const userType = req.userType;
    
    if (!userId || !userType) {
        return sendResponse(res, 401, false, "User not authenticated");
    }
    
    const { offerId } = req.params;
    
    if (!offerId) {
        return sendResponse(res, 400, false, "Offer ID is required");
    }
    
    try {
        // Validate MongoDB ObjectId
        const isValidObjectId = mongoose.Types.ObjectId.isValid(offerId);
        
        if (!isValidObjectId) {
            return sendResponse(res, 400, false, "Invalid offer ID format. Must be a valid MongoDB ObjectId");
        }
        
        // Find the book service offer
        const bookServiceOffer = await BookService.findOne({ 
            _id: offerId,
            deletedStatus: false 
        });
        
        if (!bookServiceOffer) {
            return sendResponse(res, 404, false, "Offer not found or has been deleted");
        }
        
        // Find the service
        const service = await Service.findOne({
            serviceId: bookServiceOffer.serviceId,
            deletedStatus: false,
            activeStatus: true
        });
        
        if (!service) {
            return sendResponse(res, 404, false, "Service not found or is inactive");
        }
        
        // Check if service is still open (not already in progress or done)
        if (service.doneStatus !== "Open") {
            return sendResponse(res, 400, false, `Cannot accept offer. Service status is already: ${service.doneStatus}`);
        }
        
        // Check permissions: only the customer who created the service can accept offers
        if (userType !== "customer") {
            return sendResponse(res, 403, false, "Only customers can accept offers for services.");
        }
        
        if (service.puplisherId !== userId) {
            return sendResponse(res, 403, false, "You are not authorized to accept offers for this service. Only the customer who created this service can accept offers.");
        }
        
        // Check if an offer has already been accepted for this service
        if (service.acceptedOffer && service.acceptedOffer !== null) {
            return sendResponse(res, 400, false, "An offer has already been accepted for this service");
        }
        
        // Update the accepted offer in BookService
        await BookService.updateOne(
            { _id: offerId },
            { $set: { acceptStatus: true } }
        );
        
        // Set all other offers for this service to acceptStatus: false
        await BookService.updateMany(
            { 
                serviceId: bookServiceOffer.serviceId,
                _id: { $ne: offerId },
                deletedStatus: false
            },
            { $set: { acceptStatus: false } }
        );
        
        // Create accepted offer object for Service
        const acceptedOffer = {
            workerId: bookServiceOffer.bookerId,
            workerName: bookServiceOffer.bookerName,
            workerPhone: bookServiceOffer.bookerPhone,
            workerAddress: bookServiceOffer.bookerAddress,
            startingPrice: bookServiceOffer.startingPrice,
            comingdate: bookServiceOffer.comingDate,
            notesToClient: bookServiceOffer.notesToClient || "",
            bookingDate: bookServiceOffer.bookingDate,
            acceptStatus: true,
            offerId: offerId
        };
        
        // Update service: set acceptedOffer and change status to InProgress
        await Service.updateOne(
            { serviceId: bookServiceOffer.serviceId },
            { 
                $set: { 
                    acceptedOffer: acceptedOffer,
                    doneStatus: "InProgress"
                }
            }
        );
        
        // Update acceptStatus in Service's bookedDetails array
        try {
            // Update all offers in bookedDetails array
            if (service && service.bookedDetails) {
                const updatedBookedDetails = service.bookedDetails.map(offer => {
                    if (offer.workerId === bookServiceOffer.bookerId) {
                        return { ...offer, acceptStatus: true, activeStatus: true };
                    } else {
                        return { ...offer, acceptStatus: false };
                    }
                });
                
                await Service.updateOne(
                    { serviceId: bookServiceOffer.serviceId },
                    { $set: { bookedDetails: updatedBookedDetails } }
                );
            }
        } catch (error) {
            console.log("🚀 ~ acceptOffer ~ Error updating Service bookedDetails:", error);
            // Continue even if this update fails
        }
        
        // Update acceptStatus in Worker's workerOffers array
        try {
            // Set accepted offer to true for the accepted worker
            const acceptedWorker = await Worker.findOne({ workerId: bookServiceOffer.bookerId });
            if (acceptedWorker && acceptedWorker.workerOffers) {
                const updatedWorkerOffers = acceptedWorker.workerOffers.map(offer => {
                    if (offer.serviceId === bookServiceOffer.serviceId) {
                        return { ...offer, acceptStatus: true };
                    }
                    return offer;
                });
                
                await Worker.updateOne(
                    { workerId: bookServiceOffer.bookerId },
                    { $set: { workerOffers: updatedWorkerOffers } }
                );
            }
            
            // Set all other workers' offers for this service to false
            // First, get all workers who have offers for this service
            const allOffersForService = await BookService.find({
                serviceId: bookServiceOffer.serviceId,
                deletedStatus: false,
                bookerId: { $ne: bookServiceOffer.bookerId }
            }).select('bookerId');
            
            const otherWorkerIds = [...new Set(allOffersForService.map(o => o.bookerId))];
            
            // Update each worker's offer status
            for (const workerId of otherWorkerIds) {
                const worker = await Worker.findOne({ workerId: workerId });
                if (worker && worker.workerOffers) {
                    const updatedWorkerOffers = worker.workerOffers.map(offer => {
                        if (offer.serviceId === bookServiceOffer.serviceId) {
                            return { ...offer, acceptStatus: false };
                        }
                        return offer;
                    });
                    
                    await Worker.updateOne(
                        { workerId: workerId },
                        { $set: { workerOffers: updatedWorkerOffers } }
                    );
                }
            }
        } catch (error) {
            console.log("🚀 ~ acceptOffer ~ Error updating Worker workerOffers:", error);
            // Continue even if this update fails
        }
        
        return sendResponse(res, 200, true, "Offer accepted successfully. Service status changed to InProgress.", acceptedOffer);
    } catch (error) {
        console.log("🚀 ~ acceptOffer ~ error:", error);
        return sendResponse(res, 500, false, `Error accepting offer: ${error.message}`);
    }
}

// Initiate done service process - Send OTP to customer email
export async function initiateDoneService(req, res) {
    // Get userId and userType from middleware
    const userId = req.userId || req.customerId;
    const userType = req.userType;
    
    if (!userId || !userType) {
        return sendResponse(res, 401, false, "User not authenticated");
    }
    
    const { serviceId } = req.params;
    
    if (!serviceId) {
        return sendResponse(res, 400, false, "Service ID is required");
    }
    
    try {
        // Parse serviceId to number
        const numericServiceId = parseInt(serviceId, 10);
        if (isNaN(numericServiceId) || !isFinite(numericServiceId)) {
            return sendResponse(res, 400, false, "Invalid service ID format");
        }
        
        // Find the service
        const service = await Service.findOne({
            serviceId: numericServiceId,
            deletedStatus: false,
            activeStatus: true
        });
        
        if (!service) {
            return sendResponse(res, 404, false, "Service not found or is inactive");
        }
        
        // Check if service is in InProgress status
        if (service.doneStatus !== "InProgress") {
            return sendResponse(res, 400, false, `Cannot initiate done process. Service status is: ${service.doneStatus}. Service must be InProgress.`);
        }
        
        // Check if service already has donedetails (already done)
        if (service.donedetails && service.donedetails !== null) {
            return sendResponse(res, 400, false, "Service has already been marked as done");
        }
        
        // Check permissions: only customer who created the service or the accepted worker can initiate
        if (userType === "customer") {
            if (service.puplisherId !== userId) {
                return sendResponse(res, 403, false, "Only the customer who created this service can initiate the done process");
            }
        } else if (userType === "worker") {
            if (!service.acceptedOffer || service.acceptedOffer.workerId !== userId) {
                return sendResponse(res, 403, false, "Only the worker whose offer was accepted can initiate the done process");
            }
        } else {
            return sendResponse(res, 403, false, "Only customers and workers can initiate the done process");
        }
        
        // Get customer information to send OTP
        const customer = await Customer.findOne({
            customerId: service.puplisherId,
            deletedStatus: false
        });
        
        if (!customer) {
            return sendResponse(res, 404, false, "Customer not found");
        }
        
        // Generate OTP
        const otp = await generateOTP();
        const otpNumber = parseInt(otp);
        
        // Save OTP to customer's doneOTP field
        await Customer.updateOne(
            { customerId: service.puplisherId },
            { $set: { doneOTP: otpNumber } }
        );
        
        // Send OTP to customer email
        const html = `
            <div style="font-family:Arial, sans-serif; color: #333 ; padding:20px;">
            <h2 style=" color: #eb7c2d;">Service Completion Verification Code (OTP)</h2>
                <p style="font-size: 20px; font-weight: bold; color: #edb229 ; margin: 5px 0" >Dear ${customer.fullName},</p>
                <p>Your service "${service.serviceTitle}" is ready to be marked as completed. Please use the One-Time Password (OTP) below to complete the verification process:</p>
                <p style="font-size: 26px; font-weight: bold; color: #eb7c2d ; text-align: center; margin:20px 0">${otp}</p>
                <p>Please share this OTP with the worker face-to-face to complete the service.</p>
                <p>This OTP is valid for 10 minutes. Please do not share it with anyone for security reasons.</p>
                <p>If you did not request this verification, please contact our support team immediately.</p>
                <p>Best regards,<br>
                    <strong style="font-weight: bold; color: #edb229; margin:5px 0">ORVICO team</strong></p>
            </div>
        `;
        
        const sendOTP = await sendOTPEmail(customer.email, "Service Completion Verification Code", html);
        
        if (!sendOTP) {
            return sendResponse(res, 500, false, "Failed to send OTP email. Please try again later.");
        }
        
        return sendResponse(res, 200, true, "OTP has been sent to the customer's email address. Please share the OTP with the worker face-to-face.");
    } catch (error) {
        console.log("🚀 ~ initiateDoneService ~ error:", error);
        return sendResponse(res, 500, false, `Error initiating done service: ${error.message}`);
    }
}

// Complete done service - Submit form with OTP validation
export async function completeDoneService(req, res) {
    // Get userId and userType from middleware
    const userId = req.userId || req.customerId;
    const userType = req.userType;
    
    if (!userId || !userType) {
        return sendResponse(res, 401, false, "User not authenticated");
    }
    
    const { serviceId } = req.params;
    const { otp, doneDate, finalPrice, notesToServiceProvider } = req.body;
    
    if (!serviceId) {
        return sendResponse(res, 400, false, "Service ID is required");
    }
    
    // Validate required fields
    const requiredKeys = ['otp', 'doneDate', 'finalPrice'];
    const validFailed = validateFields(requiredKeys, req.body);
    if (!validFailed.valid) {
        return sendResponse(
            res,
            400,
            false,
            `missing or empty fields: ${(validFailed.missing).join(", ")}`
        );
    }
    
    try {
        // Parse serviceId to number
        const numericServiceId = parseInt(serviceId, 10);
        if (isNaN(numericServiceId) || !isFinite(numericServiceId)) {
            return sendResponse(res, 400, false, "Invalid service ID format");
        }
        
        // Validate OTP is a number
        const otpNumber = parseInt(otp, 10);
        if (isNaN(otpNumber) || !isFinite(otpNumber)) {
            return sendResponse(res, 400, false, "OTP must be a valid number");
        }
        
        // Validate finalPrice is a number
        const price = parseFloat(finalPrice);
        if (isNaN(price) || price <= 0) {
            return sendResponse(res, 400, false, "Final price must be a positive number");
        }
        
        // Find the service
        const service = await Service.findOne({
            serviceId: numericServiceId,
            deletedStatus: false,
            activeStatus: true
        });
        
        if (!service) {
            return sendResponse(res, 404, false, "Service not found or is inactive");
        }
        
        // Check if service is in InProgress status
        if (service.doneStatus !== "InProgress") {
            return sendResponse(res, 400, false, `Cannot complete service. Service status is: ${service.doneStatus}. Service must be InProgress.`);
        }
        
        // Check if service already has donedetails (already done)
        if (service.donedetails && service.donedetails !== null) {
            return sendResponse(res, 400, false, "Service has already been marked as done");
        }
        
        // Check permissions: only customer who created the service or the accepted worker can complete
        if (userType === "customer") {
            if (service.puplisherId !== userId) {
                return sendResponse(res, 403, false, "Only the customer who created this service can complete it");
            }
        } else if (userType === "worker") {
            if (!service.acceptedOffer || service.acceptedOffer.workerId !== userId) {
                return sendResponse(res, 403, false, "Only the worker whose offer was accepted can complete the service");
            }
        } else {
            return sendResponse(res, 403, false, "Only customers and workers can complete services");
        }
        
        // Get customer to verify OTP
        const customer = await Customer.findOne({
            customerId: service.puplisherId,
            deletedStatus: false
        });
        
        if (!customer) {
            return sendResponse(res, 404, false, "Customer not found");
        }
        
        // Verify OTP
        if (!customer.doneOTP || customer.doneOTP !== otpNumber) {
            return sendResponse(res, 400, false, "Invalid OTP. Please check the OTP code and try again.");
        }
        
        // Get worker information from accepted offer
        const worker = await Worker.findOne({
            workerId: service.acceptedOffer.workerId,
            deletedStatus: false
        });
        
        if (!worker) {
            return sendResponse(res, 404, false, "Worker not found");
        }
        
        // Check if DoneService already exists for this service
        let doneService = await DoneService.findOne({ serviceId: numericServiceId });
        
        if (doneService) {
            // Update existing DoneService
            doneService.doneDate = doneDate;
            doneService.finalPrice = price;
            doneService.notesToServiceProvider = notesToServiceProvider ? notesToServiceProvider.trim() : null;
            doneService.doneOtp = otpNumber;
            doneService.doneStatus = true;
            await doneService.save();
        } else {
            // Create new DoneService
            doneService = await DoneService.create({
                serviceId: numericServiceId,
                donerId: worker.workerId.toString(),
                donerName: worker.fullName,
                donerPhone: worker.phone,
                donerAddress: worker.address,
                doneDate: doneDate,
                finalPrice: price,
                notesToServiceProvider: notesToServiceProvider ? notesToServiceProvider.trim() : null,
                doneOtp: otpNumber,
                doneStatus: true,
                activeStatus: true,
                deletedStatus: false
            });
        }
        
        // Update service: set donedetails and change status to Done
        await Service.updateOne(
            { serviceId: numericServiceId },
            { 
                $set: { 
                    donedetails: doneService,
                    doneStatus: "Done"
                }
            }
        );
        
        // Update BookService acceptStatus for the accepted offer (mark as done)
        await BookService.updateMany(
            { 
                serviceId: numericServiceId,
                bookerId: service.acceptedOffer.workerId,
                acceptStatus: true,
                deletedStatus: false
            },
            { $set: { acceptStatus: true } } // Keep acceptStatus true, service is done
        );
        
        // Clear OTP from customer
        await Customer.updateOne(
            { customerId: service.puplisherId },
            { $set: { doneOTP: null } }
        );
        
        return sendResponse(res, 200, true, "Service marked as done successfully", doneService);
    } catch (error) {
        console.log("🚀 ~ completeDoneService ~ error:", error);
        return sendResponse(res, 500, false, `Error completing service: ${error.message}`);
    }
}

// Submit review for a completed service
// Customer can submit a review (rating 1-5 and comment) for the worker who completed the service
export async function submitReview(req, res) {
    // Get userId and userType from middleware
    const userId = req.userId || req.customerId;
    const userType = req.userType;
    
    if (!userId || !userType) {
        return sendResponse(res, 401, false, "User not authenticated");
    }
    
    const { serviceId } = req.params;
    const { rating, comment } = req.body;
    
    if (!serviceId) {
        return sendResponse(res, 400, false, "Service ID is required");
    }
    
    // Validate required fields
    const requiredKeys = ['rating', 'comment'];
    const validFailed = validateFields(requiredKeys, req.body);
    if (!validFailed.valid) {
        return sendResponse(
            res,
            400,
            false,
            `missing or empty fields: ${(validFailed.missing).join(", ")}`
        );
    }
    
    try {
        // Parse serviceId to number
        const numericServiceId = parseInt(serviceId, 10);
        if (isNaN(numericServiceId) || !isFinite(numericServiceId)) {
            return sendResponse(res, 400, false, "Invalid service ID format");
        }
        
        // Validate rating is a number between 1 and 5
        const ratingNumber = parseInt(rating, 10);
        if (isNaN(ratingNumber) || ratingNumber < 1 || ratingNumber > 5) {
            return sendResponse(res, 400, false, "Rating must be a number between 1 and 5");
        }
        
        // Validate comment is not empty after trimming
        const trimmedComment = comment ? comment.trim() : "";
        if (trimmedComment.length === 0) {
            return sendResponse(res, 400, false, "Comment cannot be empty");
        }
        
        // Check permissions: only customers can submit reviews
        if (userType !== "customer") {
            return sendResponse(res, 403, false, "Only customers can submit reviews");
        }
        
        // Find the service
        const service = await Service.findOne({
            serviceId: numericServiceId,
            deletedStatus: false,
            activeStatus: true
        });
        
        if (!service) {
            return sendResponse(res, 404, false, "Service not found or is inactive");
        }
        
        // Check if customer owns this service
        if (service.puplisherId !== userId) {
            return sendResponse(res, 403, false, "You are not authorized to review this service. Only the customer who created this service can submit a review.");
        }
        
        // Check if service is completed (has donedetails and status is Done)
        if (service.doneStatus !== "Done" || !service.donedetails || service.donedetails === null) {
            return sendResponse(res, 400, false, "Cannot submit review. Service must be completed first.");
        }
        
        // Check if customer has already submitted a review for this service
        if (service.reviewsOfService && Array.isArray(service.reviewsOfService)) {
            const existingReview = service.reviewsOfService.find(
                review => review.customerId === userId && review.serviceId === numericServiceId
            );
            if (existingReview) {
                return sendResponse(res, 400, false, "You have already submitted a review for this service");
            }
        }
        
        // Get worker information from accepted offer
        if (!service.acceptedOffer || !service.acceptedOffer.workerId) {
            return sendResponse(res, 404, false, "Worker information not found for this service");
        }
        
        const worker = await Worker.findOne({
            workerId: service.acceptedOffer.workerId,
            deletedStatus: false
        });
        
        if (!worker) {
            return sendResponse(res, 404, false, "Worker not found");
        }
        
        // Get customer information
        const customer = await Customer.findOne({
            customerId: userId,
            deletedStatus: false
        });
        
        if (!customer) {
            return sendResponse(res, 404, false, "Customer not found");
        }
        
        // Create review object
        const review = {
            serviceId: numericServiceId,
            serviceTitle: service.serviceTitle,
            customerId: userId,
            customerName: customer.fullName,
            workerId: service.acceptedOffer.workerId,
            workerName: service.acceptedOffer.workerName,
            rating: ratingNumber,
            comment: trimmedComment,
            reviewDate: new Date()
        };
        
        // Add review to Service's reviewsOfService array
        await Service.updateOne(
            { serviceId: numericServiceId },
            { $push: { reviewsOfService: review } }
        );
        
        // Add review to Worker's warningMessages array (as requested by user)
        await Worker.updateOne(
            { workerId: service.acceptedOffer.workerId },
            { $push: { warningMessages: review } }
        );
        
        return sendResponse(res, 201, true, "Review submitted successfully", review);
    } catch (error) {
        console.log("🚀 ~ submitReview ~ error:", error);
        return sendResponse(res, 500, false, `Error submitting review: ${error.message}`);
    }
}

// // Create multiple services at once
// export async function createManyServices(req, res) {
//     // Verify token validation from middleware
//     if (!req.userId || !req.userType) {
//         return sendResponse(res, 401, false, "Invalid or missing authentication token. Please login again.");
//     }

//     // Get user info from database
//     const userInfo = await getUserInfo(req.userId);
//     if (!userInfo) {
//         return sendResponse(res, 404, false, "User not found");
//     }

//     // Only customers can create services
//     if (userInfo.userType !== "customer") {
//         return sendResponse(res, 403, false, "Only customers can create services. Workers and admins are not allowed.");
//     }

//     // Validate request body contains services array
//     const { services } = req.body;

//     if (!services || !Array.isArray(services)) {
//         return sendResponse(res, 400, false, "Request body must contain a 'services' array.");
//     }

//     if (services.length === 0) {
//         return sendResponse(res, 400, false, "Services array cannot be empty.");
//     }

//     // Validate required fields for each service
//     const requiredKeys = [
//         'title',
//         'description',
//         'serviceAddress',
//         'servicecity',
//         'typeOfPlace',
//         'categoryOfService',
//         'PreferredDate',
//         'budget'
//     ];

//     // Validate each service in the array
//     for (let i = 0; i < services.length; i++) {
//         const service = services[i];
//         const validFailed = validateFields(requiredKeys, service);
//         if (!validFailed.valid) {
//             return sendResponse(
//                 res,
//                 400,
//                 false,
//                 `Service at index ${i} is missing or has empty fields: ${(validFailed.missing).join(", ")}`
//             );
//         }

//         // Validate budget is a number
//         const budget = parseFloat(service.budget);
//         if (isNaN(budget) || budget <= 0) {
//             return sendResponse(res, 400, false, `Service at index ${i} has invalid budget. Must be a positive number.`);
//         }
//     }

//     try {
//         // Get the last serviceId to start numbering from
//         const lastService = await Service.findOne().sort({ serviceId: -1 });
//         let nextServiceId = lastService ? lastService.serviceId + 1 : 1;

//         // Check for duplicate titles
//         const titles = services.map(s => s.title.trim());
//         const duplicateTitles = titles.filter((title, index) => titles.indexOf(title) !== index);
//         if (duplicateTitles.length > 0) {
//             return sendResponse(res, 400, false, `Duplicate titles found in request: ${duplicateTitles.join(", ")}`);
//         }

//         // Check if any titles already exist in database
//         const existingServices = await Service.find({ serviceTitle: { $in: titles } });
//         if (existingServices.length > 0) {
//             const existingTitles = existingServices.map(s => s.serviceTitle);
//             return sendResponse(res, 409, false, `Services with these titles already exist: ${existingTitles.join(", ")}`);
//         }

//         // Prepare services data for insertion
//         const servicesData = services.map((service, index) => {
//             const serviceData = {
//                 serviceId: nextServiceId + index,
//                 serviceTitle: service.title.trim(),
//                 serviceDetails: service.description.trim(),
//                 serviceAbout: service.about ? service.about.trim() : "",
//                 serviceImage: service.serviceImage ? service.serviceImage.trim() : "/api/uploads/services/default.png",
//                 puplisherId: userInfo.id,
//                 puplisherName: userInfo.name,
//                 clintPhone: userInfo.phone,
//                 clintAddress: userInfo.address || "",
//                 serviceAddress: service.serviceAddress.trim(),
//                 servicecity: service.servicecity.trim(),
//                 typeOfPlace: service.typeOfPlace.trim(),
//                 categoryOfService: service.categoryOfService.trim(),
//                 PreferredDate: service.PreferredDate.trim(),
//                 budget: parseFloat(service.budget),
//                 bookedDetails: service.values ? (Array.isArray(service.values) ? service.values : [service.values]) : [],
//                 activeStatus: true,
//                 deletedStatus: false,
//             };
//             return serviceData;
//         });

//         // Insert all services
//         const createdServices = await Service.insertMany(servicesData);

//         // Get serviceIds for updating customer's serviceHistory
//         const serviceIds = createdServices.map(s => s.serviceId);

//         // Add all serviceIds to customer's serviceHistory
//         try {
//             await Customer.updateOne(
//                 { customerId: userInfo.id },
//                 { $push: { serviceHistory: { $each: serviceIds } } }
//             );
//         } catch (error) {
//             console.log("🚀 ~ createManyServices ~ Error updating serviceHistory:", error);
//             // Continue even if serviceHistory update fails
//         }

//         return sendResponse(
//             res,
//             201,
//             true,
//             `Successfully created ${createdServices.length} service(s)`,
//             {
//                 count: createdServices.length,
//                 services: createdServices
//             }
//         );
//     } catch (error) {
//         console.log("🚀 ~ createManyServices ~ error:", error);
        
//         // Handle duplicate key errors
//         if (error.code === 11000) {
//             const field = Object.keys(error.keyPattern)[0];
//             return sendResponse(res, 409, false, `Duplicate ${field} found. Some services may already exist.`);
//         }
        
//         return sendResponse(res, 500, false, `Error creating services: ${error.message}`);
//     }
// }
