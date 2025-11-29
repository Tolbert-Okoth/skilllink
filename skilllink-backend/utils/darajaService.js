const axios = require('axios');
const logger = require('./logger');

// Daraja API endpoints (use sandbox)
const AUTH_URL = 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials';
const STK_PUSH_URL = 'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest';

/**
 * Gets the OAuth token from Safaricom
 */
const getDarajaToken = async () => {
  try {
    const consumerKey = process.env.MPESA_CONSUMER_KEY;
    const consumerSecret = process.env.MPESA_CONSUMER_SECRET;
    const auth = 'Basic ' + Buffer.from(consumerKey + ':' + consumerSecret).toString('base64');

    const response = await axios.get(AUTH_URL, {
      headers: {
        Authorization: auth,
      },
    });
    return response.data.access_token;
  } catch (err) {
    logger.error('Error getting Daraja token:', err.response ? err.response.data : err.message);
    throw new Error('M-Pesa auth failed');
  }
};

/**
 * Generates the M-Pesa password (Timestamp + Shortcode + Passkey)
 */
const generatePassword = () => {
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;
  
  const y = new Date().getFullYear();
  const m = (new Date().getMonth() + 1).toString().padStart(2, '0');
  const d = new Date().getDate().toString().padStart(2, '0');
  const h = new Date().getHours().toString().padStart(2, '0');
  const min = new Date().getMinutes().toString().padStart(2, '0');
  const s = new Date().getSeconds().toString().padStart(2, '0');
  const timestamp = `${y}${m}${d}${h}${min}${s}`;
  
  const password = Buffer.from(shortcode + passkey + timestamp).toString('base64');
  return { password, timestamp };
};

/**
 * Initiates the STK Push
 */
const initiateSTKPush = async (phoneNumber, amount, accountReference) => {
  try {
    const token = await getDarajaToken();
    const { password, timestamp } = generatePassword();
    
    const shortcode = process.env.MPESA_SHORTCODE;
    const callbackURL = process.env.MPESA_CALLBACK_URL;

    // Format phone number to 254...
    const formattedPhone = phoneNumber.startsWith('0') 
      ? `254${phoneNumber.substring(1)}`
      : phoneNumber;

    const payload = {
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline', // or 'CustomerBuyGoodsOnline'
      Amount: Math.round(amount), // M-Pesa requires a whole number
      PartyA: formattedPhone, // The user's phone number
      PartyB: shortcode, // Your paybill/till number
      PhoneNumber: formattedPhone,
      CallBackURL: callbackURL,
      AccountReference: accountReference.substring(0, 12), // Max 12 chars
      TransactionDesc: 'Payment for SkillLink Job',
    };

    const response = await axios.post(STK_PUSH_URL, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    return response.data; // This contains CheckoutRequestID
  } catch (err) {
    logger.error('Error initiating STK push:', err.response ? err.response.data : err.message);
    throw new Error('M-Pesa STK push failed');
  }
};

module.exports = {
  initiateSTKPush,
};