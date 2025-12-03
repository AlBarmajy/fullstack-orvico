import { Router } from "express";
import userRoutes from "./userRoutes.js";
import authRoutes from "./authRoutes.js";
import categoryRoutes from "./categoryRoutes.js";
import serviceRoutes from "./serviceRoutes.js";
import contactRoutes from "./contactRoutes.js";

const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/users', userRoutes);
routes.use('/categories', categoryRoutes);
routes.use('/services', serviceRoutes);
routes.use('/contacts', contactRoutes);

export default routes;