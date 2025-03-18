import { PrismaClient } from "@prisma/client";



const prisma = new PrismaClient();

export const executeCampaignSteps = async (campaign) => {
  console.log(`Executing campaign: ${campaign.name}`);

  for (const lead of campaign.leads) {
    console.log(`Processing lead: ${lead.leadId}`);

    for (const template of campaign.templates) {
      console.log(`Sending message to ${lead.leadId}: "${template.message}" after ${template.delayDays} days`);
      
      
      await new Promise((resolve) => setTimeout(resolve, template.delayDays * 1000));

    
      await prisma.campaignLead.update({
        where: { id: lead.id },
        data: { status: "contacted" },
      });

      console.log(`Message sent to lead ${lead.leadId}`);
    }
  }

 
  await prisma.campaign.update({
    where: { id: campaign.id },
    data: { status: "completed" },
  });

  console.log(`Campaign "${campaign.name}" execution completed!`);
};
