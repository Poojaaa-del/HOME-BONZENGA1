// Simple test script to verify vendor API endpoints
const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:3001';

async function testVendorRegistration() {
  console.log('🧪 Testing Vendor Registration...');
  
  const testVendor = {
    email: 'test-vendor@example.com',
    password: 'TestPassword123',
    firstName: 'Test',
    lastName: 'Vendor',
    phone: '+1234567890',
    shopName: 'Test Beauty Salon',
    description: 'A test beauty salon for API testing',
    address: '123 Test Street',
    city: 'Test City',
    state: 'Test State',
    zipCode: '12345',
    mondayHours: '9:00 AM - 6:00 PM',
    tuesdayHours: '9:00 AM - 6:00 PM',
    wednesdayHours: '9:00 AM - 6:00 PM',
    thursdayHours: '9:00 AM - 6:00 PM',
    fridayHours: '9:00 AM - 6:00 PM',
    saturdayHours: '10:00 AM - 4:00 PM',
    sundayHours: 'Closed'
  };

  try {
    const response = await fetch(`${BASE_URL}/api/vendor/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testVendor),
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Vendor registration successful:', data.message);
      return true;
    } else {
      console.log('❌ Vendor registration failed:', data.error);
      return false;
    }
  } catch (error) {
    console.log('❌ Network error during registration:', error.message);
    return false;
  }
}

async function testVendorLogin() {
  console.log('🧪 Testing Vendor Login...');
  
  const loginData = {
    email: 'test-vendor@example.com',
    password: 'TestPassword123'
  };

  try {
    const response = await fetch(`${BASE_URL}/api/vendor/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(loginData),
    });

    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Vendor login successful:', data.message);
      console.log('📋 Vendor data:', {
        name: data.vendor.name,
        email: data.vendor.email,
        shopName: data.vendor.shopName,
        status: data.vendor.status
      });
      return true;
    } else {
      console.log('❌ Vendor login failed:', data.error);
      return false;
    }
  } catch (error) {
    console.log('❌ Network error during login:', error.message);
    return false;
  }
}

async function testHealthCheck() {
  console.log('🧪 Testing API Health...');
  
  try {
    const response = await fetch(`${BASE_URL}/api/health`);
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ API Health check passed:', data.message);
      return true;
    } else {
      console.log('❌ API Health check failed');
      return false;
    }
  } catch (error) {
    console.log('❌ API is not running:', error.message);
    return false;
  }
}

async function runTests() {
  console.log('🚀 Starting Vendor API Tests...\n');
  
  // Test API health first
  const healthOk = await testHealthCheck();
  if (!healthOk) {
    console.log('\n❌ API is not running. Please start the server first.');
    return;
  }
  
  console.log('');
  
  // Test registration
  const registrationOk = await testVendorRegistration();
  
  console.log('');
  
  // Test login (only if registration succeeded or vendor already exists)
  const loginOk = await testVendorLogin();
  
  console.log('\n📊 Test Results:');
  console.log(`Health Check: ${healthOk ? '✅' : '❌'}`);
  console.log(`Registration: ${registrationOk ? '✅' : '❌'}`);
  console.log(`Login: ${loginOk ? '✅' : '❌'}`);
  
  if (healthOk && (registrationOk || loginOk)) {
    console.log('\n🎉 Vendor authentication system is working!');
  } else {
    console.log('\n⚠️  Some tests failed. Check the server logs for details.');
  }
}

// Run the tests
runTests().catch(console.error);
