
import dotenv from 'dotenv';

dotenv.config();

export const JWT_SECRET = process.env.JWT_SECRET || 'a_very_secure_and_long_secret_for_dev';
