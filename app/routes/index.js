import express from "express";
import authRoutes from "../routes/AllRoutes/authRoutes.js"
import leadsRoutes from "../routes/AllRoutes/leadsRoutes.js"
import campaignsRoutes from  "../routes/AllRoutes/campaignRoutes.js"
import linkedinRoutes from "../routes/AllRoutes/linkedinRoutes.js"
const router = express.Router();


router.use("/api", authRoutes);
router.use("/api", leadsRoutes);
router.use("/api", campaignsRoutes);
router.use("/api", linkedinRoutes);



export default router;