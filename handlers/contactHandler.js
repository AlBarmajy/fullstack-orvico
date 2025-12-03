import { Contact } from "../models/Contacts.js";
import { sendResponse } from "../utils/helper.js";
import { validateFields } from "../utils/validate.js";

// Get contact data (only active and not deleted)
export async function getContactData(req, res) {
    try {
        const contact = await Contact.findOne({
            activeStatus: true,
            deletedStatus: false
        });

        if (!contact) {
            return sendResponse(res, 404, false, "Contact information not found", []);
        }

        // Return contact data without sensitive information (email password)
        const { contactEmailPassword, ...contactData } = contact.toObject();

        return sendResponse(res, 200, true, "Contact data retrieved successfully", contactData);
    } catch (error) {
        console.log("🚀 ~ getContactData ~ error:", error);
        return sendResponse(res, 500, false, "Error retrieving contact data", []);
    }
}

// Create new contact data
export async function createContactData(req, res) {
    // Validate required fields
    const requiredKeys = [
        'adminUserName',
        'contactEmail',
        'contactEmailPassword',
        'onlineTime',
        'contactphone',
        'officeAddress'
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
    
    const {
        adminUserName,
        contactEmail,
        contactEmailPassword,
        onlineTime,
        contactphone,
        officeAddress,
        facebookLink,
        twitterLink,
        instagramLink,
        LinkedinLink
    } = req.body;
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail)) {
        return sendResponse(res, 400, false, "Invalid contact email format");
    }
    
    // Validate phone format
    const phoneRegex = /^01[0-9]{9}$/;
    if (!phoneRegex.test(contactphone)) {
        return sendResponse(res, 400, false, "Invalid phone number format");
    }
    
    // Check if contactEmail already exists
    const existingEmail = await Contact.findOne({ contactEmail });
    if (existingEmail) {
        return sendResponse(res, 409, false, "Contact email already exists");
    }
    
    // Check if contactphone already exists
    const existingPhone = await Contact.findOne({ contactphone });
    if (existingPhone) {
        return sendResponse(res, 409, false, "Contact phone number already exists");
    }
    
    // Get the next contactId
    const lastContact = await Contact.findOne().sort({ contactId: -1 });
    const nextContactId = lastContact ? lastContact.contactId + 1 : 1;
    
    // Create contact
    try {
        const contact = await Contact.create({
            contactId: nextContactId,
            adminUserName: adminUserName.trim().toLowerCase(),
            contactEmail: contactEmail.trim().toLowerCase(),
            contactEmailPassword: contactEmailPassword.trim(),
            onlineTime: onlineTime.trim(),
            contactphone: contactphone.trim(),
            officeAddress: officeAddress.trim(),
            activeStatus: true,
            deletedStatus: false,
            facebookLink: facebookLink ? facebookLink.trim() : null,
            twitterLink: twitterLink ? twitterLink.trim() : null,
            instagramLink: instagramLink ? instagramLink.trim() : null,
            LinkedinLink: LinkedinLink ? LinkedinLink.trim() : null
        });
        
        // Return success without password
        const { contactEmailPassword: _, ...contactData } = contact.toObject();
        return sendResponse(res, 201, true, "Contact data created successfully", contactData);
    } catch (error) {
        console.log("🚀 ~ createContactData ~ error:", error);
        if (error.code === 11000) {
            // Duplicate key error
            const field = Object.keys(error.keyPattern)[0];
            return sendResponse(res, 409, false, `${field} already exists`);
        }
        return sendResponse(res, 500, false, "Error creating contact data");
    }
}

