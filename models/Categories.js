import mongoose from "mongoose";

const CategorySchema = mongoose.Schema({
    categoryId:{ type: Number, required: true, unique: true },
    categoryName: { type: String, required: true, trim: true, unique:true },
    categoryImage:{type: String, required: true, trim: true, unique:true },
    activeStatus: { type: Boolean, default: true },
    deletedStatus: { type: Boolean, default: false },
    
});


const Category = mongoose.model("Category", CategorySchema);
export { Category };