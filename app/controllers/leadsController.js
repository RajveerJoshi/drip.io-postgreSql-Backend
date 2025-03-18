import { PrismaClient } from "@prisma/client";



const prisma = new PrismaClient();

export const getAllLeads = async (req, res) => {
  try {
    const leads = await prisma.lead.findMany();
    res.json(leads);
  } catch (error) {
    console.error("Error fetching leads:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getLeadById = async (req, res) => {
  try {
    const lead = await prisma.lead.findUnique({ where: { id: req.params.id } });
    if (!lead) return res.status(404).json({ message: "Lead not found" });
    res.json(lead);
  } catch (error) {
    console.error("Error fetching lead:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const createLead = async (req, res) => {
  try {
    const { leads, name, linkedinUrl } = req.body;
    
    console.log("Received Body:", req.body);
    console.log("Leads Array Found:", JSON.stringify(leads, null, 2)); 

    if (leads && Array.isArray(leads)) {
      for (let lead of leads) {
        console.log("Checking Lead:", lead);
        if (!lead.name || !lead.linkedinUrl) { 
          console.log("Invalid Lead Found:", lead); 
          return res.status(400).json({ message: "Each lead must have a name and LinkedIn URL." });
        }
      }

      const createdLeads = await prisma.lead.createMany({
        data: leads,
        skipDuplicates: true,
      });

      return res.status(201).json({ message: "Leads added successfully", data: createdLeads });
    } else if (name && linkedinUrl) {
      console.log("Single Lead Found:", { name, linkedinUrl });

      const lead = await prisma.lead.create({
        data: { name, linkedinUrl },
      });

      return res.status(201).json({ message: "Lead added successfully", data: lead });
    } else {
      console.log("Invalid Request Body:", req.body);
      return res.status(400).json({ message: "Invalid request. Provide either 'name & linkedinUrl' for single lead or 'leads' array for multiple." });
    }
  } catch (error) {
    console.error("Error creating lead(s):", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

  

export const bulkUploadLeads = async (req, res) => {
  try {
    const { leads } = req.body;
    if (!Array.isArray(leads) || leads.length === 0 || leads.length > 1000) {
      return res.status(400).json({ message: "Send an array of leads (max 1000 at a time)." });
    }

    const linkedinUrls = leads.map((lead) => lead.linkedinUrl);
    const existingLeads = await prisma.lead.findMany({
      where: { linkedinUrl: { in: linkedinUrls } },
      select: { linkedinUrl: true },
    });

    const existingUrls = new Set(existingLeads.map((lead) => lead.linkedinUrl));
    const newLeads = leads.filter((lead) => !existingUrls.has(lead.linkedinUrl));
    const skippedLeads = leads.filter((lead) => existingUrls.has(lead.linkedinUrl));

    if (newLeads.length > 0) {
      await prisma.lead.createMany({ data: newLeads });
    }

    return res.status(201).json({
      message: "Bulk upload complete.",
      insertedCount: newLeads.length,
      skippedCount: skippedLeads.length,
      skippedLeads,
    });
  } catch (error) {
    console.error("Bulk Upload Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const updateLead = async (req, res) => {
  try {
    const { name, linkedinUrl, status } = req.body;
    const lead = await prisma.lead.update({
      where: { id: req.params.id },
      data: { name, linkedinUrl, status },
    });

    res.json(lead);
  } catch (error) {
    console.error("Error updating lead:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteLead = async (req, res) => {
  try {
    await prisma.lead.delete({ where: { id: req.params.id } });
    res.json({ message: "Lead deleted successfully" });
  } catch (error) {
    console.error("Error deleting lead:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const performLeadAction = async (req, res) => {
  try {
    const { leadId, actionType } = req.body;

    if (!leadId || !actionType) {
      return res.status(400).json({ message: "leadId and actionType are required." });
    }

    const lead = await prisma.lead.findUnique({ where: { id: leadId } });
    if (!lead) return res.status(404).json({ message: "Lead not found." });

    if (actionType === "send_message" && lead.status !== "Connected") {
      return res.status(400).json({ message: "Cannot send message. Lead is not connected." });
    }

    const action = await prisma.leadAction.create({
      data: { leadId, actionType, status: "pending" },
    });

    res.status(201).json({ message: "Action initiated.", action });
  } catch (error) {
    console.error("Action Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};



export const updateLeadActionStatus = async (req, res) => {
  try {
    const { leadId, actionId } = req.params; 


    
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: "Status is required." });
    }

    const allowedStatuses = ["pending", "completed", "failed"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value." });
    }

    const leadAction = await prisma.leadAction.findUnique({
      where: { id: actionId, leadId },
    });

    if (!leadAction) {
      return res.status(404).json({ message: "Lead action not found." });
    }

    
    const updatedAction = await prisma.leadAction.update({
      where: { id: actionId },
      data: { status },
    });

    res.status(200).json({ message: "Lead action status updated.", updatedAction });
  } catch (error) {
    console.error("Update Action Status Error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

