import { sendResponse } from "../utils/helper.js"

export function handleError (error, req, res, next) {
    console.log(error)
    
    // Handle JSON parsing errors
    if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
        return sendResponse(res, 400, false, "Invalid JSON format. Please check your request body. If this endpoint doesn't require a body, make sure to remove the Content-Type header or send an empty body.")
    }
    
    const message = error.message;
    sendResponse(res, 400, false, message)
}