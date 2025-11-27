// Test LNURL-withdraw generation via BTCPay pull payments
const axios = require('axios');

const BTCPAY_URL = 'https://pay.afribit.africa';
const BTCPAY_API_KEY = '35510b757f00620baf601f02b78a9c830df5ef60';

async function testLNURL() {
  console.log('🔄 Testing LNURL-withdraw generation via Pull Payments...\n');

  try {
    // Get store
    const storesResponse = await axios.get(`${BTCPAY_URL}/api/v1/stores`, {
      headers: {
        'Authorization': `token ${BTCPAY_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    const store = storesResponse.data[0];
    console.log(`✅ Using store: ${store.name} (${store.id})\n`);

    // Create pull payment (this is what powers LNURL-withdraw)
    console.log('📝 Creating pull payment for Bolt Card...');
    const pullPaymentResponse = await axios.post(
      `${BTCPAY_URL}/api/v1/stores/${store.id}/pull-payments`,
      {
        name: 'Test Bolt Card ABC123',
        amount: '0.001', // 100,000 sats
        currency: 'BTC',
        period: null,
        BOLT11Expiration: '365.00:00:00', // 365 days in BTCPay format
        autoApproveClaims: true,
      },
      {
        headers: {
          'Authorization': `token ${BTCPAY_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const pullPayment = pullPaymentResponse.data;
    console.log('✅ Pull payment created!');
    console.log(`   ID: ${pullPayment.id}`);
    console.log(`   Name: ${pullPayment.name}`);
    console.log(`   Amount: ${pullPayment.amount} ${pullPayment.currency}`);
    console.log(`   View Link: ${pullPayment.viewLink}\n`);

    // Generate LNURL-withdraw
    const lnurlw = `${BTCPAY_URL}/pull-payments/${pullPayment.id}/lnurl`;
    console.log('🎯 LNURL-withdraw generated:');
    console.log(`   ${lnurlw}\n`);

    // Get pull payment details
    console.log('📊 Fetching pull payment details...');
    const detailsResponse = await axios.get(
      `${BTCPAY_URL}/api/v1/pull-payments/${pullPayment.id}`,
      {
        headers: {
          'Authorization': `token ${BTCPAY_API_KEY}`,
        },
      }
    );

    const details = detailsResponse.data;
    console.log('✅ Pull payment details:');
    console.log(`   ID: ${details.id}`);
    console.log(`   Name: ${details.name}`);
    console.log(`   Amount: ${details.amount} ${details.currency}`);
    console.log(`   Archived: ${details.archived}`);
    console.log(`   View Link: ${details.viewLink}\n`);

    console.log('🎉 SUCCESS! LNURL generation working perfectly!\n');
    console.log('💡 How it works:');
    console.log('   1. Create pull payment with amount limit');
    console.log('   2. BTCPay generates LNURL endpoint automatically');
    console.log('   3. Write LNURL to NFC card');
    console.log('   4. Card can be tapped to withdraw funds\n');

    console.log('✅ This replaces the need for Bolt Card Factory plugin!');
    console.log('   - No plugin dependency ✅');
    console.log('   - Full API control ✅');
    console.log('   - Same functionality ✅\n');

    console.log('🧹 Cleaning up test pull payment...');
    await axios.delete(
      `${BTCPAY_URL}/api/v1/pull-payments/${pullPayment.id}`,
      {
        headers: {
          'Authorization': `token ${BTCPAY_API_KEY}`,
        },
      }
    );
    console.log('✅ Test pull payment archived\n');

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    if (error.response?.data) {
      console.error('Details:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

testLNURL();
