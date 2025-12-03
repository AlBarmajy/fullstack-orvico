import bcrypt from "bcrypt";

// export function sendResponse(res, code, status, message, data=[]) {
//   // res.statusCode = code;
//   // res.setHeader('Content-Type', 'application/json');
//   // const response = { code, status, message, data};
//   // res.end(JSON.stringify(response));

//   res.status(code).json({ code, status, message, data });
// }

export function sendResponse(res, code, success, message, data = []){
    res.status(code).json({success, message, data});
};

export async function hashPassword(pass) {
  const saltRounds = 10;
  const hashed = await bcrypt.hash(pass, saltRounds);
  return hashed;
}

export async function isPassValid(enteredPass, savedPass) {
  return await bcrypt.compare(enteredPass, savedPass);
}


export async function generateOTP() {
  const digits = "0123456789"
  let otp = '';
  for(let i = 1; i <= 6; i++ ){
    otp += digits[Math.floor(Math.random()*10)]
  }
  return otp;
}
