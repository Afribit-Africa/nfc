// Enhanced BTCPay test to check plugin directly
const axios = require('axios');

const BTCPAY_URL = 'https://pay.afribit.africa';
const BTCPAY_API_KEY = '35510b757f00620baf601f02b78a9c830df5ef60';

async function testBoltCardPlugin() {
  console.log('🔄 Testing Bolt Card Factory plugin access...\n');

  try {
    // Get stores first
    const storesResponse = await axios.get(`${BTCPAY_URL}/api/v1/stores`, {
      headers: {
        'Authorization': `token ${BTCPAY_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    console.log(`✅ Found ${storesResponse.data.length} store(s)\n`);

    // Try each store
    for (const store of storesResponse.data) {
      console.log(`\n📦 Testing store: ${store.name} (${store.id})`);

      // Try different plugin endpoint patterns
      const endpoints = [
        `/plugins/boltcards/stores/${store.id}/factories`,
        `/api/v1/stores/${store.id}/plugins/boltcard`,
        `/plugins/boltcard/factories`,
      ];

      for (const endpoint of endpoints) {
        try {
          console.log(`   Trying: ${endpoint}`);
          const response = await axios.get(`${BTCPAY_URL}${endpoint}`, {
            headers: {
              'Authorization': `token ${BTCPAY_API_KEY}`,
              'Content-Type': 'application/json',
            },
          });

          console.log(`   ✅ SUCCESS! Plugin endpoint found!`);
          console.log(`   Response:`, JSON.stringify(response.data, null, 2));
          return;
        } catch (error) {
          if (error.response?.status === 404) {
            console.log(`   ❌ 404 Not Found`);
          } else if (error.response?.status === 403) {
            console.log(`   ❌ 403 Forbidden - Check API key permissions`);
          } else {
            console.log(`   ❌ Error: ${error.response?.status || error.message}`);
          }
        }
      }
    }

    console.log('\n\n⚠️  Bolt Card Factory plugin endpoints not accessible.');
    console.log('\n📋 To install Bolt Card Factory:');
    console.log('   1. Go to https://pay.afribit.africa');
    console.log('   2. Select a store');
    console.log('   3. Settings → Plugins');
    console.log('   4. Find "Bolt Card Factory" and click Install/Enable');
    console.log('   5. Configure the plugin settings');
    console.log('\n   Then run this test again!\n');

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testBoltCardPlugin();
