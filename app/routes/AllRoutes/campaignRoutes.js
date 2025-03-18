import express from "express";
import {
  createCampaign,
  getAllCampaigns,
  getCampaignById,
  updateCampaign,
  deleteCampaign,
  executeCampaign,
} from "../../controllers/campaignController.js";

const router = express.Router();

router.post("/createCampaign", createCampaign);
router.get("/getAllCampaigns", getAllCampaigns); 
router.get("/getCampaignById/:id", getCampaignById); 
router.put("/updateCampaign/:id", updateCampaign); 
router.delete("/deleteCampaign/:id", deleteCampaign); 
router.post("/execute/:id", executeCampaign);

export default router;