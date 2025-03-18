import { PrismaClient } from "@prisma/client";
import { executeCampaignSteps } from "../utiils/campaignExecutor.js";

const prisma = new PrismaClient();

export const createCampaign = async (req, res) => {
    try {
      const { name, description, leads, templates } = req.body;
  
      if (!name || !leads || leads.length === 0) {
        return res.status(400).json({ message: "Campaign name and at least one lead are required." });
      }
  
      const campaign = await prisma.campaign?.create({
        data: {
          name,
          description,
          status: "pending",
          leads: {
            create: leads.map((leadId) => ({ leadId })),
          },
          templates: {
            create: templates.map(({ message, delayDays, order }) => ({
              message,
              delayDays,
              order,
            })),
          },
        },
        include: {
          leads: true,
          templates: true,
        },
      });
  
      res.status(201).json({ message: "Campaign created successfully!", campaign });
    } catch (error) {
      console.error("Campaign Creation Error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
  

  export const getAllCampaigns = async (req, res) => {
    try {
      const campaigns = await prisma.campaign.findMany({
        include: { leads: true, templates: true },
      });
      res.status(200).json(campaigns);
    } catch (error) {
      console.error("Fetch Campaigns Error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
  

  export const getCampaignById = async (req, res) => {
    try {
      const { id } = req.params;
      const campaign = await prisma.campaign.findUnique({
        where: { id },
        include: { leads: true, templates: true },
      });
  
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found." });
      }
  
      res.status(200).json(campaign);
    } catch (error) {
      console.error("Fetch Campaign Error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
  

  export const updateCampaign = async (req, res) => {
    try {
      const { id } = req.params;
      const { name, description, leads, templates } = req.body;
  
      const campaign = await prisma.campaign.update({
        where: { id },
        data: {
          name,
          description,
          leads: {
            deleteMany: {}, 
            create: leads.map((leadId) => ({ leadId })),
          },
          templates: {
            deleteMany: {}, 
            create: templates.map(({ message, delayDays, order }) => ({
              message,
              delayDays,
              order,
            })),
          },
        },
        include: { leads: true, templates: true },
      });
  
      res.status(200).json({ message: "Campaign updated successfully!", campaign });
    } catch (error) {
      console.error("Update Campaign Error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
  
 
  export const deleteCampaign = async (req, res) => {
    try {
      const { id } = req.params;
      await prisma.campaign.delete({ where: { id } });
      res.status(200).json({ message: "Campaign deleted successfully!" });
    } catch (error) {
      console.error("Delete Campaign Error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
  
 
  export const executeCampaign = async (req, res) => {
    try {
      const { id } = req.params;
  
      const campaign = await prisma.campaign.findUnique({
        where: { id },
        include: { leads: true, templates: true },
      });
  
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
  
     
      executeCampaignSteps(campaign);
  
      res.status(200).json({ message: "Campaign execution started." });
    } catch (error) {
      console.error("Execute Campaign Error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };