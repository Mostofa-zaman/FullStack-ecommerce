const getPaymentPayload = (tranId, amount, dbUser, customer, user) => {
    return {
        store_id: process.env.AAMARPAY_STORE_ID,
        tran_id: tranId,
        success_url: process.env.AAMARPAY_SUCCESS_URL,
        fail_url: process.env.AAMARPAY_FAIL_URL,
        cancel_url: process.env.AAMARPAY_CANCEL_URL,
        amount,
        currency: 'BDT',
        signature_key: process.env.AAMARPAY_SIGNATURE_KEY,
        desc: 'Ecommerce Order Payment',
        cus_name: customer.name || dbUser.fullName || 'Customer',
        cus_email:
            customer.email ||
            dbUser.email ||
            user.email ||
            'customer@example.com',
        cus_add1: customer.address1 || 'N/A',
        cus_add2: customer.address2 || '',
        cus_city: customer.city || 'Dhaka',
        cus_state: customer.state || 'Dhaka',
        cus_postcode: customer.postcode || '1000',
        cus_country: customer.country || 'Bangladesh',
        cus_phone: customer.phone || '01700000000',
        type: 'json'
    };
};
module.exports = getPaymentPayload;