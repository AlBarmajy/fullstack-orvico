import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export function generateToken(customerId){
    const token = jwt.sign(
        {customerID: customerId},
        process.env.JWT_SECRET_KEY,
        {expiresIn: process.env.JWT_EXPIRES_IN},
    );

    return token;
}