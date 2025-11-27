// Quick test script to verify Blink API connection
const axios = require('axios');

const BLINK_API_KEY = 'blink_jjUCcEhalJGoCiewaDBSjDQOyZb7sxNA4mRiH4WH5mwuM3nyzXodW0hZwojrceYT';
const BLINK_API_URL = 'https://api.blink.sv/graphql';

async function testBlinkConnection() {
  console.log('🔄 Testing Blink API connection...\n');

  const query = `
    query Me {
      me {
        id
        defaultAccount {
          wallets {
            id
            walletCurrency
            balance
          }
        }
      }
    }
  `;

  try {
    const response = await axios.post(
      BLINK_API_URL,
      { query },
      {
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': BLINK_API_KEY,
        },
      }
    );

    if (response.data.errors) {
      console.error('❌ Blink API Error:', response.data.errors);
      process.exit(1);
    }

    const accountData = response.data.data.me;

    console.log('✅ Blink API Connection Successful!\n');
    console.log('Account ID:', accountData.id);
    console.log('\nWallets:');

    accountData.defaultAccount.wallets.forEach(wallet => {
      console.log(`  - ${wallet.walletCurrency}: ${wallet.id} (Balance: ${wallet.balance} sats)`);
    });

    console.log('\n✅ All systems go! Blink API is working correctly.\n');

    // Verify the wallet IDs match
    const btcWallet = accountData.defaultAccount.wallets.find(w => w.walletCurrency === 'BTC');
    const usdWallet = accountData.defaultAccount.wallets.find(w => w.walletCurrency === 'USD');

    console.log('Verification:');
    console.log('  BTC Wallet ID:', btcWallet?.id);
    console.log('  Expected:     ', '8b118d4f-3adb-439d-a71d-a86e832474b6');
    console.log('  Match:', btcWallet?.id === '8b118d4f-3adb-439d-a71d-a86e832474b6' ? '✅' : '❌');

    console.log('\n  USD Wallet ID:', usdWallet?.id);
    console.log('  Expected:     ', '95db9b00-c6d6-4aee-bd76-44aeb23349ec');
    console.log('  Match:', usdWallet?.id === '95db9b00-c6d6-4aee-bd76-44aeb23349ec' ? '✅' : '❌');

  } catch (error) {
    console.error('❌ Connection Failed:');
    console.error('Error:', error.response?.data || error.message);
    process.exit(1);
  }
}

testBlinkConnection();
