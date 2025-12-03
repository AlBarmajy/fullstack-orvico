import multer from "multer";
import path from "node:path";
import fs from "node:fs";

// Ensure uploads/categories directory exists
const uploadBaseDir = path.join(process.cwd(), "uploads");
const categoriesDir = path.join(uploadBaseDir, "categories");
if (!fs.existsSync(uploadBaseDir)) {
  fs.mkdirSync(uploadBaseDir);
}
if (!fs.existsSync(categoriesDir)) {
  fs.mkdirSync(categoriesDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, categoriesDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext).replace(/\s+/g, "_");
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${baseName}-${uniqueSuffix}${ext}`);
  },
});

export const uploadCategoryImage = multer({
  storage,
}).single("categoryImage");


