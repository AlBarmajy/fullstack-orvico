import { sendResponse } from "../utils/helper.js";

export function LangMiddleware(req, res, next){
    const lang = req.headers['accept-language'];
    if (!lang) {
        return sendResponse(res, 400, false, "missing lang")
    }
    if (lang!="en" && lang!="ar" ) {
        return sendResponse(res, 406, false, "invalid lang expression" );
    }
    req.lang = lang;
    next();
}