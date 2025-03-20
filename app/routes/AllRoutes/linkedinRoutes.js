import express from 'express';
import { linkedInAuth, linkedInCallback } from '../../controllers/linkedinAuthController.js';

const router = express.Router();

router.get('/linkedin', linkedInAuth);
router.get('/linkedin/callback', linkedInCallback);

export default router;
