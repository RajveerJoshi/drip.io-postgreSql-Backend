import axios from 'axios';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const SALT_ROUNDS = 10;

// Redirect User to LinkedIn Login
export const linkedInAuth = (req, res) => {
    const linkedInAuthURL = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${process.env.LINKEDIN_CLIENT_ID}&redirect_uri=${process.env.LINKEDIN_REDIRECT_URI}&scope=r_liteprofile%20r_emailaddress`;
    res.redirect(linkedInAuthURL);
};

// Encrypt Function
const encryptData = async (data) => {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    return await bcrypt.hash(data, salt);
};

// Handle LinkedIn Callback & Store Data
export const linkedInCallback = async (req, res) => {
    const { code } = req.query;

    try {
        // Get Access Token
        const { data } = await axios.post('https://www.linkedin.com/oauth/v2/accessToken', null, {
            params: {
                grant_type: "authorization_code",
                code,
                redirect_uri: process.env.LINKEDIN_REDIRECT_URI,
                client_id: process.env.LINKEDIN_CLIENT_ID,
                client_secret: process.env.LINKEDIN_CLIENT_SECRET,
            },
        });

        const accessToken = data.access_token;

        // Fetch Profile Info
        const { data: profile } = await axios.get("https://api.linkedin.com/v2/me", {
            headers: { Authorization: `Bearer ${accessToken}` },
        });

        const { data: emailData } = await axios.get("https://api.linkedin.com/v2/emailAddress?q=members&projection=(elements*(handle~))", {
            headers: { Authorization: `Bearer ${accessToken}` },
        });

        const linkedInName = `${profile.localizedFirstName} ${profile.localizedLastName}`;
        const linkedInEmail = emailData.elements[0]["handle~"].emailAddress;

        // Encrypt Token and Email
        const encryptedToken = await encryptData(accessToken);
        const encryptedEmail = await encryptData(linkedInEmail);

        // Store in Database
        let user = await prisma.user.findUnique({ where: { email: linkedInEmail } });

        if (!user) {
            user = await prisma.user.create({
                data: {
                    email: encryptedEmail,
                    linkedInEmail: encryptedEmail,
                    linkedInToken: encryptedToken,
                },
            });
        } else {
            await prisma.user.update({
                where: { email: linkedInEmail },
                data: { linkedInToken: encryptedToken, linkedInEmail: encryptedEmail },
            });
        }

        res.json({ message: "LinkedIn Connected!", user });
    } catch (error) {
        console.error("LinkedIn Auth Error:", error);
        res.status(500).json({ error: "LinkedIn authentication failed" });
    }
};
