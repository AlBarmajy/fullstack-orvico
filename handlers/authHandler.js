import mongoose from "mongoose";
import { generateToken } from "../utils/createToken.js";
import { generateOTP, isPassValid, sendResponse, hashPassword } from "../utils/helper.js";
import { validateFields } from "../utils/validate.js";
import { Customer } from "../models/Customers.js";
import { Worker } from "../models/Workers.js";
import { Admin } from "../models/Admins.js";
import { sendOTPEmail } from "../utils/email.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export async function  customerLogin (req, res) {
    // Accept either userName or email field
    const { userName, email: emailInput, password } = req.body;
    const identifier = userName || emailInput;
    
    if (!identifier || (typeof identifier === 'string' && identifier.trim() === '')) {
        return sendResponse(res, 400, false, "userName or email is required");
    }
    
    if (!password || (typeof password === 'string' && password.trim() === '')) {
        return sendResponse(res, 400, false, "password is required");
    }

    // Search query - search by userName OR email, exclude only if deletedStatus is explicitly true
    const searchQuery = {
        $or: [
            { userName: identifier },
            { email: identifier }
        ],
        deletedStatus: { $ne: true }
    };

    var userInfo = await Customer.findOne(searchQuery);
    if(userInfo == null ){
        // return sendResponse(res, 406, false, "Customer Not founded")
        userInfo = await Worker.findOne(searchQuery);
        if(userInfo == null ){
            // return sendResponse(res, 406, false, "Worker Not founded")
            //======================admin login======================
            userInfo = await Admin.findOne(searchQuery);
            if(userInfo == null ){
                return sendResponse(res, 406, false, "user Not founded")
            }
            else{
                const {adminId, fullName, email, phone } = userInfo;
                const savedPass = userInfo.password;
                const userType = "admin";
                const passValid = await isPassValid(password, savedPass);
                if (!passValid) {
                    return sendResponse(res, 406, false, "invalid password")
                }
                console.log(userInfo);
                const token = generateToken(adminId);

                // Save token to admin document
                await Admin.updateOne({ adminId }, { $set: { token } });    
                const response = {
                    adminId,
                    fullName,
                    email,
                    phone,
                    token,
                    userType,
                }
                return sendResponse(res, 200, true, "admin login done", response)
            }
        }
        else{
            const {workerId, fullName, email, phone, NIDnumber, age, workerImage, address, city, hiredate, workerskills, workerOffers, appliedBy, warningCount, warningMessages } = userInfo;
            const savedPass = userInfo.password;
            const userType = "worker";
            const passValid = await isPassValid(password, savedPass);
            if (!passValid) {
                return sendResponse(res, 406, false, "invalid password")
            }
            console.log(userInfo);
            const token = generateToken(workerId);
    
    // Save token to worker document
    const updateResult = await Worker.updateOne({ workerId }, { $set: { token }});
    console.log("🚀 ~ worker login ~ token saved:", updateResult.modifiedCount > 0, "workerId:", workerId);
    
    // Verify token was saved
    const verifyWorker = await Worker.findOne({ workerId });
    if (verifyWorker && verifyWorker.token !== token) {
        console.error("Token mismatch after save! Expected:", token.substring(0, 20) + "...", "Got:", verifyWorker.token ? verifyWorker.token.substring(0, 20) + "..." : "null");
    }
    
            const response = {
                workerId,
                fullName,
                email,
                phone,
                NIDnumber,
                age,
                workerImage,
                address,
                city,
                hiredate,
                workerskills,
                workerOffers,
                appliedBy,
                city,
                warningCount,
                warningMessages,
                token,
                userType,
                
            }
            return sendResponse(res, 200, true, "worker login done", response)
        }
    }
    const {customerId, userName: dbUserName, fullName, email, phone, address, city, profileimage, serviceHistory } = userInfo;
    const savedPass = userInfo.password;
    const userType = "customer";
    const passValid = await isPassValid(password, savedPass);
    if (!passValid) {
        return sendResponse(res, 406, false, "invalid password")
    }
    console.log(userInfo);
    const token = generateToken(customerId);
    
    // Save token to customer document
    const updateResult = await Customer.updateOne({ customerId }, { $set: { token } });
    console.log("🚀 ~ customer login ~ token saved:", updateResult.modifiedCount > 0, "customerId:", customerId);
    
    // Verify token was saved
    const verifyCustomer = await Customer.findOne({ customerId });
    if (verifyCustomer && verifyCustomer.token !== token) {
        console.error("⚠️ Token mismatch after save! Expected:", token.substring(0, 20) + "...", "Got:", verifyCustomer.token ? verifyCustomer.token.substring(0, 20) + "..." : "null");
    }
    
    
    const response = {
        customerId,
        userName: dbUserName,
        fullName,
        email,
        phone,
        address,
        city,
        profileimage,
        serviceHistory,
        token,
        userType,   
    }
    
    return sendResponse(res, 200, true, "customer login done", response)
}

// export async function workerLogin (req, res) {
//     const requiredKeys = [ 'userName', 'password' ]
//     const validFaild = validateFields (requiredKeys, req.body);
//     if( !validFaild.valid){
//         return sendResponse(res, 400, false, `missing or empty fields: ${(validFaild.missing).join(", ")} `)
//     }
//     const {userName, password} = req.body;
//     const userInfo = await Worker.findOne({userName});
// }



//---------forget password---------
export async function forgetPass (req, res) {
    // Accept either userName or email field
    const { userName, email } = req.body;
    const identifier = userName || email;
    
    if (!identifier || (typeof identifier === 'string' && identifier.trim() === '')) {
        return sendResponse(res, 400, false, "userName or email is required");
    }

    // Search query - search by userName OR email, exclude only if deletedStatus is explicitly true
    const searchQuery = {
        $or: [
            { userName: identifier },
            { email: identifier }
        ],
        deletedStatus: { $ne: true }
    };

    // Search in Customer first
    let userInfo = await Customer.findOne(searchQuery);
    let userType = "customer";
    let userIdentifier = {};
    
    if(userInfo == null ){
        // Search in Worker
        userInfo = await Worker.findOne(searchQuery);
        if(userInfo == null ){
            // Search in Admin
            userInfo = await Admin.findOne(searchQuery);
        if(userInfo == null ){
            return sendResponse(res, 406, false, "user Not founded")
            }
            userType = "admin";
            userIdentifier = { userName: userInfo.userName };
        } else {
            userType = "worker";
            userIdentifier = { userName: userInfo.userName };
        }
    } else {
        userIdentifier = { userName: userInfo.userName };
    }

    const otp = await generateOTP();
    const otpNumber = parseInt(otp);
    
    // Get the email for sending OTP
    const userEmail = userInfo.email || identifier;
    
    // Save OTP to user record
    if (userType === "customer") {
        await Customer.updateOne(userIdentifier, { otp: otpNumber });
    } else if (userType === "worker") {
        await Worker.updateOne(userIdentifier, { otp: otpNumber });
    } else if (userType === "admin") {
        // Admin model might not have OTP field, but we'll try
        // await Admin.updateOne(userIdentifier, { otp: otpNumber }).catch(() => {});
        console.log("admin dont save the otp");
    }

        const html = `
            <div style="font-family:Arial, sans-serif; color: #333 ; padding:20px;">
            <h2 style=" color: #eb7c2d;">Verification Code(OTP)</h2>
                <p style="font-size: 20px; font-weight: bold; color: #edb229 ; margin: 5px 0" >Dear User,</p>
                <p>We received a request to reset your password. Please use the One-Time Password (OTP) below to complete your verification process:</p>
                <p style="font-size: 26px; font-weight: bold; color: #eb7c2d ; text-align: center; margin:20px 0">${otp}</p>
                <p>This OTP is valid for 2 minutes. Please do not share it with anyone for security reasons.</p>
                <p>If you did not request this verification, please ignore this email or contact our support team immediately.</p>
                <p>Best regards,<br>
                    <strong style="font-weight: bold; color: #edb229; margin:5px 0">ORVICO team</strong></p>
            </div>
        `;

    const sendOTP = await sendOTPEmail(userEmail, "Reset your password verification", html);
    
    if (!sendOTP) {
        return sendResponse(res, 500, false, "Failed to send OTP email. Please try again later.");
    }
    
    // OTP sent successfully
    sendResponse(res, 200, true, "OTP has been sent to your email address");
}

//---------reset password---------
export async function resetPassword(req, res) {
    // Accept either userName or email field, plus OTP and newPassword
    const { userName, email, otp, newPassword } = req.body;
    const identifier = userName || email;
    
    if (!identifier || (typeof identifier === 'string' && identifier.trim() === '')) {
        return sendResponse(res, 400, false, "userName or email is required");
    }
    
    if (!otp || (typeof otp === 'string' && otp.trim() === '')) {
        return sendResponse(res, 400, false, "OTP is required");
    }
    
    if (!newPassword || (typeof newPassword === 'string' && newPassword.trim() === '')) {
        return sendResponse(res, 400, false, "newPassword is required");
    }
    
    // Convert OTP to number for comparison
    const otpNumber = parseInt(otp);
    if (isNaN(otpNumber)) {
        return sendResponse(res, 400, false, "Invalid OTP format");
    }
    
    // Search query - search by userName OR email, exclude only if deletedStatus is explicitly true
    const searchQuery = {
        $or: [
            { userName: identifier },
            { email: identifier }
        ],
        deletedStatus: { $ne: true }
    };
    
    // Search in Customer first
    let userInfo = await Customer.findOne(searchQuery);
    let userType = "customer";
    let userIdentifier = {};
    
    if(userInfo == null ){
        // Search in Worker
        userInfo = await Worker.findOne(searchQuery);
        if(userInfo == null ){
            // Search in Admin
            userInfo = await Admin.findOne(searchQuery);
            if(userInfo == null ){
                return sendResponse(res, 404, false, "User not found");
            }
            userType = "admin";
            userIdentifier = { userName: userInfo.userName };
        } else {
            userType = "worker";
            userIdentifier = { userName: userInfo.userName };
        }
    } else {
        userIdentifier = { userName: userInfo.userName };
    }
    
    // Check if OTP matches (only for customer and worker, admin doesn't have OTP)
    if (userType === "admin") {
        return sendResponse(res, 403, false, "Admin password reset is not supported via OTP");
    }
    
    // Verify OTP
    const storedOTP = userInfo.otp;
    if (!storedOTP || storedOTP !== otpNumber) {
        return sendResponse(res, 401, false, "Invalid or expired OTP");
    }
    
    // Hash the new password
    const hashedPassword = await hashPassword(newPassword);
    const passRegex = /^[A-Z](?=.*\d)[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]{7,}$/;
    if (!passRegex.test(newPassword)) {
        return sendResponse(res, 403, false, "Invalid password format");
    }
    
    // Update password and clear OTP
    if (userType === "customer") {
        await Customer.updateOne(
            userIdentifier, 
            { 
                password: hashedPassword,
                otp: null  // Clear OTP after successful reset
            }
        );
    } else if (userType === "worker") {
        await Worker.updateOne(
            userIdentifier, 
            { 
                password: hashedPassword,
                otp: null  // Clear OTP after successful reset
            }
        );
    }
    
    return sendResponse(res, 200, true, "Password reset successfully");
}

// Logout - Clear token from user document
// Note: UserAuth middleware already validates token and sets req.userId and req.userType
export async function logout(req, res) {
    // Get userId and userType from middleware (already validated)
    const userId = req.userId || req.customerId;
    const userType = req.userType;
    
    if (!userId) {
        return sendResponse(res, 401, false, "User ID not found in request");
    }
    
    try {
        let updateResult;
        
        // Clear token based on user type - use $unset to remove the field (avoids sparse index issues)
        if (userType === "customer") {
            updateResult = await Customer.updateOne({ customerId: userId }, { $unset: { token: "" } });
        } else if (userType === "worker") {
            updateResult = await Worker.updateOne({ workerId: userId }, { $unset: { token: "" } });
        } else if (userType === "admin") {
            updateResult = await Admin.updateOne({ adminId: userId }, { $unset: { token: "" } });
        } else {
            // Fallback: try all three if userType is not set
            updateResult = await Customer.updateOne({ customerId: userId }, { $unset: { token: "" } });
            if (updateResult.matchedCount === 0) {
                updateResult = await Worker.updateOne({ workerId: userId }, { $unset: { token: "" } });
                if (updateResult.matchedCount === 0) {
                    updateResult = await Admin.updateOne({ adminId: userId }, { $unset: { token: "" } });
                }
            }
        }
        
        if (updateResult.matchedCount === 0) {
            return sendResponse(res, 404, false, "User not found");
        }
        
        return sendResponse(res, 200, true, "Logged out successfully");
    } catch (error) {
        console.log("🚀 ~ logout ~ error:", error);
        console.log("🚀 ~ logout ~ error details:", error.message, error.stack);
        return sendResponse(res, 500, false, `Error during logout: ${error.message}`);
    }
}



// =================Get user information by userName=============
export async function getUserByUserName(req, res) {
    const requiredKeys = ['userName'];
    const validFailed = validateFields(requiredKeys, req.body);
    if (!validFailed.valid) {
        return sendResponse(res, 400, false, `missing or empty fields: ${(validFailed.missing).join(", ")}`);
    }

    const { userName } = req.body;

    // Search in Customer first
    let userInfo = await Customer.findOne({ userName, deletedStatus: false });
    if (userInfo != null) {
        const { customerId, fullName, email, phone, address, city, profileimage, serviceHistory } = userInfo;
        const response = {
            customerId,
            userName,
            fullName,
            email,
            phone,
            address,
            city,
            profileimage,
            serviceHistory,
            userType: "customer"
        };
        return sendResponse(res, 200, true, "Customer found", response);
    }

    // Search in Worker
    userInfo = await Worker.findOne({ userName, deletedStatus: false });
    if (userInfo != null) {
        const { workerId, fullName, email, phone, NIDnumber, age, workerImage, address, city, hiredate, workerskills, workerOffers, appliedBy, warningCount, warningMessages } = userInfo;
        const response = {
            workerId,
            fullName,
            email,
            phone,
            NIDnumber,
            age,
            workerImage,
            address,
            city,
            hiredate,
            workerskills,
            workerOffers,
            appliedBy,
            warningCount,
            warningMessages,
            userType: "worker"
        };
        return sendResponse(res, 200, true, "Worker found", response);
    }

    // Search in Admin
    userInfo = await Admin.findOne({ userName, deletedStatus: false });
    if (userInfo != null) {
        const { adminId, fullName, email, phone } = userInfo;
        const response = {
            adminId,
            fullName,
            email,
            phone,
            userType: "admin"
        };
        return sendResponse(res, 200, true, "Admin found", response);
    }

    return sendResponse(res, 404, false, "User not found");
}

// ================Customer signup=================== 
export async function customerSignup(req, res) {
    // This function ONLY creates new customer accounts
    // User must use /login endpoint separately to authenticate and get token
    // Validate required fields
    const requiredKeys = [
        'userName',
        'fullName',
        'email',
        'password',
        'confirmPassword',
        'phone',
        'address',
        'city'
    ];
    
    const validFailed = validateFields(requiredKeys, req.body);
    if (!validFailed.valid) {
        return sendResponse(
            res,
            405,
            false,
            `missing or empty fields: ${(validFailed.missing).join(", ")}`
        );
    }
    
    const { userName, fullName, email, password, confirmPassword, phone, address, city } = req.body;
    
    // Validate that password and confirmPassword match
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return sendResponse(res, 401, false, "Invalid email format");
    }
    
    // Validate password strength (minimum 8 characters)
    if (password.length < 8) {
        return sendResponse(res, 402, false, "Password must be at least 8 characters long");
    }
    
    // Validate phone format
    const phoneRegex = /^01[0-9]{9}$/;
    if (!phoneRegex.test(phone)) {
        return sendResponse(res, 403, false, "Invalid phone number format");
    }

    const passRegex = /^[A-Z](?=.*\d)[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]{7,}$/;
    if (!passRegex.test(password)) {
        return sendResponse(res, 403, false, "Invalid password format");
    }
    
    if (password !== confirmPassword) {
        return sendResponse(res, 400, false, "Password and confirm password do not match");
    }
    // Check if userName already exists (prevent duplicate accounts)
    const existingUserName = await Customer.findOne({ userName });
    if (existingUserName) {
        return sendResponse(res, 409, false, "Username already exists.");
    }
    
    // Check if email already exists (prevent duplicate accounts)
    const existingEmail = await Customer.findOne({ email });
    if (existingEmail) {
        return sendResponse(res, 409, false, "Email already exists.");
    }
    
    // Check if phone already exists (prevent duplicate accounts)
    const existingPhone = await Customer.findOne({ phone });
    if (existingPhone) {
        return sendResponse(res, 407, false, "Phone number already exists.");
    }
    
    // Get the next customerId
    const lastCustomer = await Customer.findOne().sort({ customerId: -1 });
    const nextCustomerId = lastCustomer ? lastCustomer.customerId + 1 : 1;
    
    // Hash the password before storing
    const hashedPassword = await hashPassword(password);
    
    // Create new customer account 
    try {
        const customer = await Customer.create({
            customerId: nextCustomerId,
            userName: userName.trim(),
            fullName: fullName.trim().toLowerCase(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim(),
            activeStatus: true,
            deletedStatus: false,
            serviceHistory: [],
            otp: `${Math.floor(100000 + Math.random() * 900000)}`,
            doneOTP: `${Math.floor(100000 + Math.random() * 900000)}`,
            
        });
        
        // Return account creation success
        const { password: _, ...customerData } = customer.toObject();
        return sendResponse(
            res, 
            201, 
            true, 
            "Customer account created successfully. Please login to get your authentication token.", 
            customerData
        );
    } catch (error) {
        console.log("🚀 ~ customerSignup ~ error:", error);
        if (error.code === 11000) {
            // Duplicate key error
            const field = Object.keys(error.keyPattern)[0];
            
            // If it's otp, doneOTP, or token, it's likely an index issue
            if (field === 'otp' || field === 'doneOTP' || field === 'token') {
                return sendResponse(res, 500, false, "Database index error. Please contact support or try again after server restart.");
            }
            
            return sendResponse(res, 409, false, `${field} already exists`);
        }
        return sendResponse(res, 500, false, "Error creating customer account");
    }
}



// ================Create Worker (Admin Only)=================== 
export async function createWorkeraccount(req, res) {
    // This function ONLY creates new worker accounts
    // Only admins can create worker accounts
    
    // Get userId and userType from middleware (UserAuth sets req.userId and req.userType)
    const userId = req.userId || req.customerId;
    const userType = req.userType;
    
    if (!userId || !userType) {
        return sendResponse(res, 401, false, "User not authenticated");
    }
    
    // Only admins can create workers
    if (userType !== "admin") {
        return sendResponse(res, 403, false, "Only admins can create worker accounts");
    }
    
    // Get admin info to set appliedBy
    const admin = await Admin.findOne({ adminId: userId, deletedStatus: { $ne: true } });
    if (!admin) {
        return sendResponse(res, 404, false, "Admin not found");
    }
    
    // Validate required fields
    const requiredKeys = [
        'userName',
        'fullName',
        'email',
        'password',
        'NIDnumber',
        'age',
        'phone',
        'address',
        'city',
        'workerskills'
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
        userName, 
        fullName, 
        email, 
        password, 
        NIDnumber, 
        age, 
        phone, 
        address, 
        city,
        workerImage,
        workerskills
    } = req.body;
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return sendResponse(res, 400, false, "Invalid email format");
    }
    
    // Validate password strength (minimum 8 characters)
    if (password.length < 8) {
        return sendResponse(res, 400, false, "Password must be at least 8 characters long");
    }
    
    const passRegex = /^[A-Z](?=.*\d)[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]{7,}$/;
    if (!passRegex.test(password)) {
        return sendResponse(res, 403, false, "Invalid password format");
    }
    // Validate phone format
    const phoneRegex = /^01[0-9]{9}$/;
    if (!phoneRegex.test(phone)) {
        return sendResponse(res, 400, false, "Invalid phone number format. Must be 01XXXXXXXXX");
    }
    
    // Validate NIDnumber (should be a number)
    const nidNumber = parseInt(NIDnumber);
    if (isNaN(nidNumber) || nidNumber <= 0 ) {
        return sendResponse(res, 400, false, "Invalid NID number format. Must be a number");
    }
    if (nidNumber.toString().length !== 14) {
        return sendResponse(res, 400, false, "Invalid NID number format. Must be 14 digits");
    }
    
    // Validate age (should be a positive number)
    const ageNumber = parseInt(age);
    if (isNaN(ageNumber) || ageNumber <= 18 || ageNumber > 60 || ageNumber.toString().length !== 2) {
        return sendResponse(res, 400, false, "Invalid age. Must be a number between 18 and 60");
    }
    
    // Check if userName already exists
    const existingUserName = await Worker.findOne({ userName });
    if (existingUserName) {
        return sendResponse(res, 409, false, "Username already exists");
    }
    
    // Check if email already exists
    const existingEmail = await Worker.findOne({ email });
    if (existingEmail) {
        return sendResponse(res, 409, false, "Email already exists");
    }
    
    // Check if phone already exists
    const existingPhone = await Worker.findOne({ phone });
    if (existingPhone) {
        return sendResponse(res, 409, false, "Phone number already exists");
    }
    
    // Check if NIDnumber already exists
    const existingNID = await Worker.findOne({ NIDnumber: nidNumber });
    if (existingNID) {
        return sendResponse(res, 409, false, "NID number already exists");
    }
    
    // Get the next workerId
    const lastWorker = await Worker.findOne().sort({ workerId: -1 });
    const nextWorkerId = lastWorker ? lastWorker.workerId + 1 : 1;
    
    // Hash the password before storing
    const hashedPassword = await hashPassword(password);
    
    // Create new worker account
    try {
        const worker = await Worker.create({
            workerId: nextWorkerId,
            userName: userName.trim(),
            fullName: fullName.trim().toLowerCase(),
            email: email.trim().toLowerCase(),
            password: hashedPassword,
            NIDnumber: nidNumber,
            age: ageNumber,
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim(),
            workerImage: workerImage ? workerImage.trim() : "",
            workerskills: workerskills,
            appliedBy: admin.userName, // Set to admin's userName
            activeStatus: true,
            deletedStatus: false,
            workerOffers: [],
            warningCount: 0,
            warningMessages: [],
            otp: `${Math.floor(100000 + Math.random() * 900000)}`,
            token: `${Math.floor(100000 + Math.random() * 900000)}`
        });
        
        // Return account creation success
        const { password: _, ...workerData } = worker.toObject();
        return sendResponse(
            res, 
            201, 
            true, 
            "Worker account created successfully", 
            workerData
        );
    } catch (error) {
        console.log("🚀 ~ createWorker ~ error:", error);
        if (error.code === 11000) {
            // Duplicate key error
            const field = Object.keys(error.keyPattern)[0];
            return sendResponse(res, 409, false, `${field} already exists`);
        }
        return sendResponse(res, 500, false, "Error creating worker account");
    }
}

// ================Get All Customers=================== 
export async function getAllCustomers(req, res) {
    try {
        const customers = await Customer.find({
            activeStatus: true,
            deletedStatus: false
        })
        .select('-password -otp -doneOTP -token') // Exclude sensitive fields
        .sort({ customerId: -1 }); // Sort by customerId descending (newest first)

        const count = customers.length;

        if (customers.length === 0) {
            return sendResponse(res, 404, false, "No customers found", { customers: [], count: 0 });
        }

        return sendResponse(res, 200, true, "Customers retrieved successfully", { customers, count });
    } catch (error) {
        console.log("🚀 ~ getAllCustomers ~ error:", error);
        return sendResponse(res, 500, false, "Error retrieving customers", []);
    }
}

// ================Get All Workers=================== 
export async function getAllWorkers(req, res) {
    try {
        const workers = await Worker.find({
            activeStatus: true,
            deletedStatus: false
        })
        .select('-password -otp -token') // Exclude sensitive fields
        .sort({ workerId: 1 }); // Sort by workerId descending (newest first)

        const count = workers.length;

        if (workers.length === 0) {
            return sendResponse(res, 404, false, "No workers found", { workers: [], count: 0 });
        }

        return sendResponse(res, 200, true, "Workers retrieved successfully", { workers, count });
    } catch (error) {
        console.log("🚀 ~ getAllWorkers ~ error:", error);
        return sendResponse(res, 500, false, "Error retrieving workers", []);
    }
}

// ================Get Customer by ID===================
export async function getCustomerById(req, res) {
    // Verify token validation from middleware
    if (!req.userId || !req.userType) {
        return sendResponse(res, 401, false, "Invalid or missing authentication token. Please login again.", []);
    }

    const { id } = req.params;
    
    if (!id) {
        return sendResponse(res, 400, false, "Customer ID is required");
    }

    try {
        let query = {
            deletedStatus: { $ne: true }
        };

        // Try to parse as number for customerId
        const numericId = parseInt(id, 10);
        const isNumeric = !isNaN(numericId) && isFinite(numericId);

        // Check if it's a valid MongoDB ObjectId
        const mongoose = (await import("mongoose")).default;
        const isValidObjectId = mongoose.Types.ObjectId.isValid(id);

        if (isNumeric && !isValidObjectId) {
            // If it's a valid number and NOT a valid ObjectId, search by customerId
            query.customerId = numericId;
        } else if (isValidObjectId && !isNumeric) {
            // If it's a valid ObjectId and NOT a number, search by _id
            query._id = id;
        } else if (isValidObjectId && isNumeric) {
            // If it could be both, try both
            query.$or = [
                { customerId: numericId },
                { _id: id }
            ];
        } else {
            return sendResponse(res, 400, false, "Invalid customer ID format. Must be a number or MongoDB ObjectId", []);
        }

        const customer = await Customer.findOne(query)
            .select('-password -otp -doneOTP -token'); // Exclude sensitive fields

        if (!customer) {
            return sendResponse(res, 404, false, "Customer not found", []);
        }

        // Authorization check: Token must belong to the requested customer
        if (req.userType !== "customer" || req.userId !== customer.customerId) {
            return sendResponse(res, 403, false, "You can only access your own customer data. This token does not belong to the requested customer.", []);
        }

        return sendResponse(res, 200, true, "Customer retrieved successfully", customer);
    } catch (error) {
        console.log("🚀 ~ getCustomerById ~ error:", error);
        return sendResponse(res, 500, false, `Error retrieving customer: ${error.message}`, []);
    }
}

// ================Get Customer by Username===================
export async function getCustomerByUsername(req, res) {
    // Verify token validation from middleware
    if (!req.userId || !req.userType) {
        return sendResponse(res, 401, false, "Invalid or missing authentication token. Please login again.", []);
    }

    const { userName } = req.params;
    
    if (!userName) {
        return sendResponse(res, 400, false, "Customer username is required");
    }

    try {
        const customer = await Customer.findOne({
            userName: userName,
            deletedStatus: { $ne: true }
        })
        .select('-password -otp -doneOTP -token'); // Exclude sensitive fields

        if (!customer) {
            return sendResponse(res, 404, false, "Customer not found", []);
        }

        // Authorization check: Token must belong to the requested customer
        if (req.userType !== "customer" || req.userId !== customer.customerId) {
            return sendResponse(res, 403, false, "You can only access your own customer data. This token does not belong to the requested customer.", []);
        }

        return sendResponse(res, 200, true, "Customer retrieved successfully", customer);
    } catch (error) {
        console.log("🚀 ~ getCustomerByUsername ~ error:", error);
        return sendResponse(res, 500, false, `Error retrieving customer: ${error.message}`, []);
    }
}

// ================Get Worker by ID===================
export async function getWorkerById(req, res) {
    // Verify token validation from middleware
    if (!req.userId || !req.userType) {
        return sendResponse(res, 401, false, "Invalid or missing authentication token. Please login again.", []);
    }

    const { id } = req.params;
    
    if (!id) {
        return sendResponse(res, 400, false, "Worker ID is required");
    }

    try {
        let query = {
            deletedStatus: { $ne: true }
        };

        // Try to parse as number for workerId
        const numericId = parseInt(id, 10);
        const isNumeric = !isNaN(numericId) && isFinite(numericId);

        // Check if it's a valid MongoDB ObjectId
        const mongoose = (await import("mongoose")).default;
        const isValidObjectId = mongoose.Types.ObjectId.isValid(id);

        if (isNumeric && !isValidObjectId) {
            // If it's a valid number and NOT a valid ObjectId, search by workerId
            query.workerId = numericId;
        } else if (isValidObjectId && !isNumeric) {
            // If it's a valid ObjectId and NOT a number, search by _id
            query._id = id;
        } else if (isValidObjectId && isNumeric) {
            // If it could be both, try both
            query.$or = [
                { workerId: numericId },
                { _id: id }
            ];
        } else {
            return sendResponse(res, 400, false, "Invalid worker ID format. Must be a number or MongoDB ObjectId", []);
        }

        const worker = await Worker.findOne(query)
            .select('-password -otp -token'); // Exclude sensitive fields

        if (!worker) {
            return sendResponse(res, 404, false, "Worker not found", []);
        }

        // Authorization check: Token must belong to the requested worker
        if (req.userType !== "worker" || req.userId !== worker.workerId) {
            return sendResponse(res, 403, false, "You can only access your own worker data. This token does not belong to the requested worker.", []);
        }

        return sendResponse(res, 200, true, "Worker retrieved successfully", worker);
    } catch (error) {
        console.log("🚀 ~ getWorkerById ~ error:", error);
        return sendResponse(res, 500, false, `Error retrieving worker: ${error.message}`, []);
    }
}

// ================Get Worker by Username===================
export async function getWorkerByUsername(req, res) {
    // Verify token validation from middleware
    if (!req.userId || !req.userType) {
        return sendResponse(res, 401, false, "Invalid or missing authentication token. Please login again.", []);
    }

    const { userName } = req.params;
    
    if (!userName) {
        return sendResponse(res, 400, false, "Worker username is required");
    }

    try {
        const worker = await Worker.findOne({
            userName: userName,
            deletedStatus: { $ne: true }
        })
        .select('-password -otp -token'); // Exclude sensitive fields

        if (!worker) {
            return sendResponse(res, 404, false, "Worker not found", []);
        }

        // Authorization check: Token must belong to the requested worker
        if (req.userType !== "worker" || req.userId !== worker.workerId) {
            return sendResponse(res, 403, false, "You can only access your own worker data. This token does not belong to the requested worker.", []);
        }

        return sendResponse(res, 200, true, "Worker retrieved successfully", worker);
    } catch (error) {
        console.log("🚀 ~ getWorkerByUsername ~ error:", error);
        return sendResponse(res, 500, false, `Error retrieving worker: ${error.message}`, []);
    }
}

// ================Get Admin by ID===================
export async function getAdminById(req, res) {
    // Verify token validation from middleware
    if (!req.userId || !req.userType) {
        return sendResponse(res, 401, false, "Invalid or missing authentication token. Please login again.", []);
    }

    const { id } = req.params;
    
    if (!id) {
        return sendResponse(res, 400, false, "Admin ID is required");
    }

    try {
        let query = {
            deletedStatus: { $ne: true }
        };

        // Try to parse as number for adminId
        const numericId = parseInt(id, 10);
        const isNumeric = !isNaN(numericId) && isFinite(numericId);

        // Check if it's a valid MongoDB ObjectId
        const mongoose = (await import("mongoose")).default;
        const isValidObjectId = mongoose.Types.ObjectId.isValid(id);

        if (isNumeric && !isValidObjectId) {
            // If it's a valid number and NOT a valid ObjectId, search by adminId
            query.adminId = numericId;
        } else if (isValidObjectId && !isNumeric) {
            // If it's a valid ObjectId and NOT a number, search by _id
            query._id = id;
        } else if (isValidObjectId && isNumeric) {
            // If it could be both, try both
            query.$or = [
                { adminId: numericId },
                { _id: id }
            ];
        } else {
            return sendResponse(res, 400, false, "Invalid admin ID format. Must be a number or MongoDB ObjectId", []);
        }

        const admin = await Admin.findOne(query)
            .select('-password -token'); // Exclude sensitive fields

        if (!admin) {
            return sendResponse(res, 404, false, "Admin not found", []);
        }

        // Authorization check: Token must belong to the requested admin
        if (req.userType !== "admin" || req.userId !== admin.adminId) {
            return sendResponse(res, 403, false, "You can only access your own admin data. This token does not belong to the requested admin.", []);
        }

        return sendResponse(res, 200, true, "Admin retrieved successfully", admin);
    } catch (error) {
        console.log("🚀 ~ getAdminById ~ error:", error);
        return sendResponse(res, 500, false, `Error retrieving admin: ${error.message}`, []);
    }
}

// ================Get Admin by Username===================
export async function getAdminByUsername(req, res) {
    // Verify token validation from middleware
    if (!req.userId || !req.userType) {
        return sendResponse(res, 401, false, "Invalid or missing authentication token. Please login again.", []);
    }

    const { userName } = req.params;
    
    if (!userName) {
        return sendResponse(res, 400, false, "Admin username is required");
    }

    try {
        const admin = await Admin.findOne({
            userName: userName,
            deletedStatus: { $ne: true }
        })
        .select('-password -token'); // Exclude sensitive fields

        if (!admin) {
            return sendResponse(res, 404, false, "Admin not found", []);
        }

        // Authorization check: Token must belong to the requested admin
        if (req.userType !== "admin" || req.userId !== admin.adminId) {
            return sendResponse(res, 403, false, "You can only access your own admin data. This token does not belong to the requested admin.", []);
        }

        return sendResponse(res, 200, true, "Admin retrieved successfully", admin);
    } catch (error) {
        console.log("🚀 ~ getAdminByUsername ~ error:", error);
        return sendResponse(res, 500, false, `Error retrieving admin: ${error.message}`, []);
    }
}

// Token validation middleware
// export async function validateToken(req, res, next) {
//     // Try different header formats
//     const authHeader = req.headers['authorization'] || req.headers['Authorization'];
    
//     if (!authHeader) {
//         return sendResponse(res, 400, false, "missing token");
//     }
    
//     // Extract token - handle both "Bearer <token>" and just "<token>"
//     let token;
//     if (authHeader.startsWith('Bearer ') || authHeader.startsWith('bearer ')) {
//         token = authHeader.split(' ')[1];
//     } else {
//         token = authHeader; // If no Bearer prefix, use the whole value
//     }
    
//     if (!token) {
//         return sendResponse(res, 400, false, "missing token");
//     }
    
//     try {
//         const decode = jwt.verify(token, process.env.JWT_SECRET_KEY);
//         req.customerId = decode.customerID; // This could be customerId, workerId, or adminId
//         next();
//     } catch (e) {
//         return sendResponse(res, 401, false, "invalid or expire token");
//     }
// }

// ================Delete Customer by ID (Admin only)===================
export async function deleteCustomerById(req, res) {
    // Verify token validation from middleware
    if (!req.userId || !req.userType) {
        return sendResponse(res, 401, false, "Invalid or missing authentication token. Please login again.");
    }

    // Check permissions: only admins can delete customers
    if (req.userType !== "admin") {
        return sendResponse(res, 403, false, "Only admins can delete customer accounts.");
    }

    const { id } = req.params;
    
    if (!id) {
        return sendResponse(res, 400, false, "Customer ID is required");
    }

    try {
        let query = {
            deletedStatus: false
        };

        // Try to parse as number for customerId
        const numericId = parseInt(id, 10);
        const isNumeric = !isNaN(numericId) && isFinite(numericId);

        // Check if it's a valid MongoDB ObjectId
        const isValidObjectId = mongoose.Types.ObjectId.isValid(id);

        if (isNumeric && !isValidObjectId) {
            // If it's a valid number and NOT a valid ObjectId, search by customerId
            query.customerId = numericId;
        } else if (isValidObjectId && !isNumeric) {
            // If it's a valid ObjectId and NOT a number, search by _id
            query._id = id;
        } else if (isValidObjectId && isNumeric) {
            // If it could be both, try both
            query.$or = [
                { customerId: numericId },
                { _id: id }
            ];
        } else {
            return sendResponse(res, 400, false, "Invalid customer ID format. Must be a number or MongoDB ObjectId");
        }

        // Find the customer
        const customer = await Customer.findOne(query);

        if (!customer) {
            return sendResponse(res, 404, false, "Customer not found or already deleted");
        }

        // Soft delete: set deletedStatus to true
        const updateResult = await Customer.updateOne(
            query,
            { $set: { deletedStatus: true } }
        );

        if (updateResult.matchedCount === 0) {
            return sendResponse(res, 404, false, "Customer not found");
        }

        return sendResponse(res, 200, true, "Customer account deleted successfully");
    } catch (error) {
        console.log("🚀 ~ deleteCustomerById ~ error:", error);
        return sendResponse(res, 500, false, `Error deleting customer: ${error.message}`);
    }
}

// ================Delete Worker by ID (Admin only)===================
export async function deleteWorkerById(req, res) {
    // Verify token validation from middleware
    if (!req.userId || !req.userType) {
        return sendResponse(res, 401, false, "Invalid or missing authentication token. Please login again.");
    }

    // Check permissions: only admins can delete workers
    if (req.userType !== "admin") {
        return sendResponse(res, 403, false, "Only admins can delete worker accounts.");
    }

    const { id } = req.params;
    
    if (!id) {
        return sendResponse(res, 400, false, "Worker ID is required");
    }

    try {
        let query = {
            deletedStatus: false
        };

        // Try to parse as number for workerId
        const numericId = parseInt(id, 10);
        const isNumeric = !isNaN(numericId) && isFinite(numericId);

        // Check if it's a valid MongoDB ObjectId
        const isValidObjectId = mongoose.Types.ObjectId.isValid(id);

        if (isNumeric && !isValidObjectId) {
            // If it's a valid number and NOT a valid ObjectId, search by workerId
            query.workerId = numericId;
        } else if (isValidObjectId && !isNumeric) {
            // If it's a valid ObjectId and NOT a number, search by _id
            query._id = id;
        } else if (isValidObjectId && isNumeric) {
            // If it could be both, try both
            query.$or = [
                { workerId: numericId },
                { _id: id }
            ];
        } else {
            return sendResponse(res, 400, false, "Invalid worker ID format. Must be a number or MongoDB ObjectId");
        }

        // Find the worker
        const worker = await Worker.findOne(query);

        if (!worker) {
            return sendResponse(res, 404, false, "Worker not found or already deleted");
        }

        // Soft delete: set deletedStatus to true
        const updateResult = await Worker.updateOne(
            query,
            { $set: { deletedStatus: true } }
        );

        if (updateResult.matchedCount === 0) {
            return sendResponse(res, 404, false, "Worker not found");
        }

        return sendResponse(res, 200, true, "Worker account deleted successfully");
    } catch (error) {
        console.log("🚀 ~ deleteWorkerById ~ error:", error);
        return sendResponse(res, 500, false, `Error deleting worker: ${error.message}`);
    }
}