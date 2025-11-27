// Test BTCPay Server connection
const axios = require('axios');

const BTCPAY_URL = 'https://pay.afribit.africa';
const BTCPAY_API_KEY = process.argv[2]; // Pass API key as command argument

if (!BTCPAY_API_KEY) {
  console.log('❌ Usage: node test-btcpay.js YOUR_API_KEY\n');
  console.log('Please provide your BTCPay API key as an argument.');
  console.log('\nHow to get your API key:');
  console.log('1. Go to https://pay.afribit.africa');
  console.log('2. Login → Profile icon → Manage Account');
  console.log('3. API Keys → Generate Key');
  console.log('4. Enable: View stores, Create stores, Modify stores, Lightning permissions');
  console.log('5. Copy the key and run: node test-btcpay.js YOUR_KEY_HERE\n');
  process.exit(1);
}

async function testBTCPayConnection() {
  console.log('🔄 Testing BTCPay Server connection...\n');
  console.log('Server:', BTCPAY_URL);
  console.log('API Key:', BTCPAY_API_KEY.substring(0, 20) + '...\n');

  try {
    // Test 1: Get user info
    console.log('Test 1: Fetching user information...');
    const userResponse = await axios.get(`${BTCPAY_URL}/api/v1/users/me`, {
      headers: {
        'Authorization': `token ${BTCPAY_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('✅ User:', userResponse.data.email || userResponse.data.id);

    // Test 2: Get stores
    console.log('\nTest 2: Fetching stores...');
    const storesResponse = await axios.get(`${BTCPAY_URL}/api/v1/stores`, {
      headers: {
        'Authorization': `token ${BTCPAY_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    console.log('✅ Found', storesResponse.data.length, 'store(s)');

    if (storesResponse.data.length > 0) {
      console.log('\nExisting stores:');
      storesResponse.data.forEach(store => {
        console.log(`  - ${store.name} (ID: ${store.id})`);
      });
    }

    // Test 3: Check Bolt Card Factory plugin
    console.log('\nTest 3: Checking Bolt Card Factory plugin...');

    if (storesResponse.data.length > 0) {
      const storeId = storesResponse.data[0].id;

      try {
        // Try to access plugin endpoint
        const pluginResponse = await axios.get(
          `${BTCPAY_URL}/plugins/boltcards/stores/${storeId}/factories`,
          {
            headers: {
              'Authorization': `token ${BTCPAY_API_KEY}`,
              'Content-Type': 'application/json',
            },
          }
        );

        console.log('✅ Bolt Card Factory plugin is installed!');
        console.log('   Factories:', pluginResponse.data.length || 0);

        if (pluginResponse.data.length > 0) {
          console.log('\nExisting factories:');
          pluginResponse.data.forEach(factory => {
            console.log(`  - ${factory.name} (ID: ${factory.id})`);
          });
        }
      } catch (pluginError) {
        if (pluginError.response?.status === 404) {
          console.log('⚠️  Bolt Card Factory plugin not found or not enabled for this store');
          console.log('   Please install: Settings → Plugins → Bolt Card Factory');
        } else {
          console.log('⚠️  Could not check plugin:', pluginError.message);
        }
      }
    }

    console.log('\n✅ BTCPay Server connection successful!\n');
    console.log('Summary:');
    console.log('  - API authentication: ✅');
    console.log('  - Stores accessible: ✅');
    console.log('  - Ready to integrate: ✅\n');

  } catch (error) {
    console.error('\n❌ Connection Failed:');

    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Error:', error.response.data);

      if (error.response.status === 401) {
        console.error('\n❗ Invalid API key. Please check:');
        console.error('   1. API key is correct');
        console.error('   2. API key has proper permissions');
        console.error('   3. API key is not expired');
      }
    } else {
      console.error('Error:', error.message);
    }

    process.exit(1);
  }
}

testBTCPayConnection();
