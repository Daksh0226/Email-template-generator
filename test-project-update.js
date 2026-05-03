// Quick test script to verify project update endpoint
const axios = require('axios');

async function testProjectUpdate() {
  try {
    // First, let's test if the endpoint exists
    const response = await axios.put('http://localhost:4000/api/projects/test-id', {
      name: 'Test Project',
      description: 'Test Description'
    }, {
      headers: {
        'Authorization': 'Bearer fake-token',
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Response:', response.data);
  } catch (error) {
    console.log('Status:', error.response?.status);
    console.log('Error message:', error.response?.data?.message);
    console.log('Full error:', error.message);
    
    // If we get a 401 (unauthorized), that means the endpoint exists but needs auth
    // If we get a 404, that means the endpoint doesn't exist
    if (error.response?.status === 401) {
      console.log('✅ Endpoint exists but requires authentication');
    } else if (error.response?.status === 404) {
      console.log('❌ Endpoint not found - route issue');
    } else {
      console.log('🔍 Other error - check logs');
    }
  }
}

testProjectUpdate();