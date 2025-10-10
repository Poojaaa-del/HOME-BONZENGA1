import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { generateTokens } from '../lib/auth';
import { logger } from '../lib/logger';

const router = Router();
const prisma = new PrismaClient();

// Vendor Registration
router.post('/register', async (req, res) => {
  try {
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      shopName,
      description,
      address,
      city,
      state,
      zipCode,
      mondayHours,
      tuesdayHours,
      wednesdayHours,
      thursdayHours,
      fridayHours,
      saturdayHours,
      sundayHours
    } = req.body;

    // Validate required fields
    if (!email || !password || !firstName || !lastName || !shopName || !address || !city || !state || !zipCode) {
      return res.status(400).json({ 
        error: 'Missing required fields: email, password, firstName, lastName, shopName, address, city, state, zipCode' 
      });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user and vendor in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create user
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          firstName,
          lastName,
          phone,
          role: 'VENDOR',
          status: 'PENDING' // Vendors need approval
        }
      });

      // Create vendor profile
      const vendor = await tx.vendor.create({
        data: {
          userId: user.id,
          shopName,
          description,
          address,
          city,
          state,
          zipCode,
          latitude: 0, // TODO: Implement geocoding
          longitude: 0, // TODO: Implement geocoding
          mondayHours,
          tuesdayHours,
          wednesdayHours,
          thursdayHours,
          fridayHours,
          saturdayHours,
          sundayHours,
          status: 'PENDING'
        }
      });

      return { user, vendor };
    });

    logger.info(`New vendor registered: ${email}`);

    res.status(201).json({
      message: 'Vendor registration successful. Please wait for admin approval.',
      userId: result.user.id,
      vendorId: result.vendor.id
    });

  } catch (error) {
    logger.error('Vendor registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Vendor Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user with vendor profile
    const user = await prisma.user.findUnique({
      where: { 
        email,
        role: 'VENDOR' // Ensure only vendors can login through this endpoint
      },
      include: {
        vendor: true
      }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if vendor account is approved
    if (user.status === 'PENDING') {
      return res.status(403).json({ 
        error: 'Your vendor account is pending approval. Please contact support.' 
      });
    }

    if (user.status === 'SUSPENDED') {
      return res.status(403).json({ 
        error: 'Your vendor account has been suspended. Please contact support.' 
      });
    }

    // Generate tokens
    const tokens = generateTokens(user);

    // Prepare vendor data
    const vendorData = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      status: user.status,
      name: `${user.firstName} ${user.lastName}`,
      phone: user.phone,
      shopName: user.vendor?.shopName,
      description: user.vendor?.description,
      address: user.vendor?.address,
      city: user.vendor?.city,
      state: user.vendor?.state,
      zipCode: user.vendor?.zipCode,
      mondayHours: user.vendor?.mondayHours,
      tuesdayHours: user.vendor?.tuesdayHours,
      wednesdayHours: user.vendor?.wednesdayHours,
      thursdayHours: user.vendor?.thursdayHours,
      fridayHours: user.vendor?.fridayHours,
      saturdayHours: user.vendor?.saturdayHours,
      sundayHours: user.vendor?.sundayHours
    };

    logger.info(`Vendor logged in: ${email}`);

    res.json({
      message: 'Login successful',
      vendor: vendorData,
      ...tokens
    });

  } catch (error) {
    logger.error('Vendor login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get Vendor Profile
router.get('/profile', async (req, res) => {
  try {
    // This would typically use authentication middleware
    // For now, we'll implement a simple version
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Authorization header required' });
    }

    // In a real implementation, you'd verify the JWT token here
    // For now, we'll return a mock response
    res.json({
      message: 'Profile endpoint - implement JWT verification'
    });

  } catch (error) {
    logger.error('Get vendor profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

export default router;
