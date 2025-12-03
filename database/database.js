import mongoose from "mongoose";

const connDB = async () => {
    try {
        const mongoURL = "mongodb://localhost:27017/ORVICO";
        await mongoose.connect(mongoURL);
        console.log("Database of ORVICO is connected");
        return mongoose.connection.db;
    }
    catch (error) {
        console.log(error);
    }
};

export { connDB };
        