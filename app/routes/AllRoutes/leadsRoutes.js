import express from "express";
import {
  getLeadById,
  createLead,
  bulkUploadLeads,
  updateLead,
  deleteLead,
  performLeadAction,
  getAllLeads,
  updateLeadActionStatus,
} from "../../controllers/leadsController.js";

const router = express.Router();

router.get("/get-all", getAllLeads);
router.get("/get-lead/:id", getLeadById);
router.post("/createLead", createLead);
router.post("/bulk-upload", bulkUploadLeads);
router.put("/update/:id", updateLead);
router.delete("/delete/:id", deleteLead);
router.post("/action", performLeadAction);
router.put("/actions/:leadId/:actionId", updateLeadActionStatus);



export default router;
