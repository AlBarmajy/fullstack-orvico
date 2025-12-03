import multer from "multer";
import path from "node:path";
import fs from "node:fs";

// Ensure uploads/services directory exists
const uploadBaseDir = path.join(process.cwd(), "uploads");
const servicesDir = path.join(uploadBaseDir, "services");
if (!fs.existsSync(uploadBaseDir)) {
  fs.mkdirSync(uploadBaseDir);
}
if (!fs.existsSync(servicesDir)) {
  fs.mkdirSync(servicesDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, servicesDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext).replace(/\s+/g, "_");
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${baseName}-${uniqueSuffix}${ext}`);
  },
});

export const uploadServiceImage = multer({
  storage,
}).single("image");

