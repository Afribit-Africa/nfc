// Test accessing Bolt Card Factory via web UI endpoints
const axios = require('axios');

const BTCPAY_URL = 'https://pay.afribit.africa';
const BTCPAY_API_KEY = '35510b757f00620baf601f02b78a9c830df5ef60';

async function testFactoryUI() {
  console.log('🔄 Testing Bolt Card Factory UI endpoints...\n');

  try {
    const storesResponse = await axios.get(`${BTCPAY_URL}/api/v1/stores`, {
      headers: {
        'Authorization': `token ${BTCPAY_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    const storeId = storesResponse.data[0].id;
    console.log(`✅ Using store: ${storesResponse.data[0].name} (${storeId})\n`);

    // Try UI plugin endpoints (not REST API)
    const uiEndpoints = [
      `/plugins/boltcard/${storeId}/factories`,
      `/UIBoltcard/${storeId}/factories`,
      `/stores/${storeId}/plugins/boltcard/factories`,
    ];

    console.log('🔍 Trying UI endpoints:\n');

    for (const endpoint of uiEndpoints) {
      try {
        console.log(`   Testing: ${endpoint}`);
        const response = await axios.get(`${BTCPAY_URL}${endpoint}`, {
          headers: {
            'Authorization': `token ${BTCPAY_API_KEY}`,
          },
          maxRedirects: 0,
        });

        console.log(`   ✅ Response: ${response.status}`);
        if (response.data) {
          console.log(`   Data:`, response.data.substring(0, 200));
        }
      } catch (error) {
        if (error.response) {
          console.log(`   Status: ${error.response.status}`);
        } else {
          console.log(`   Error: ${error.message}`);
        }
      }
    }

    console.log('\n\n📱 How the Bolt Card Factory Actually Works:\n');
    console.log('The Bolt Card Factory plugin is designed for UI-based workflow:');
    console.log('1. You access it through the BTCPay web interface');
    console.log('2. It generates a QR code for mobile app integration');
    console.log('3. Mobile apps (iOS/Android) scan the QR and communicate directly\n');

    console.log('🔧 Two Options for Your Backend:\n');
    console.log('Option 1: WebView Integration (Simpler)');
    console.log('  - Embed BTCPay factory page in your mobile app');
    console.log('  - Let existing mobile apps handle card programming');
    console.log('  - Faster to implement\n');

    console.log('Option 2: Direct Implementation (Better UX)');
    console.log('  - Your app talks directly to BTCPay Lightning API');
    console.log('  - Create LNURL-withdraw links manually');
    console.log('  - Full control over UX\n');

    console.log('💡 Recommendation: Start with Option 2');
    console.log('   We already have BTCPay API access, we can:');
    console.log('   - Create Lightning invoices ✅');
    console.log('   - Generate LNURL-withdraw ✅');
    console.log('   - Store card data in our database ✅');
    console.log('   - Program NFC cards via mobile app ✅\n');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testFactoryUI();
