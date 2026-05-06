import express from 'express';
import dotenv from 'dotenv';
import axios from 'axios';
import { authToken } from '../middleware/authentication.js';
import { getTime } from '../utils/timestamp.js';

dotenv.config();
export const router = express.Router();

router.post('/lipanampesa' , authToken , async(req , res) =>{
    const phoneNumber = req.body;
    try{
        
        const number = req.body.phoneNumber.replace(/^0/ , '')
        console.log(number);
        const phonenumber = `+254${number}`;
        const timestamp = getTime();

        // access access_token 
        const access_token = req.authData;
        if(!access_token){
            res.status(400).json({error : "Access Token is missing"})
        }

        //Callback url
        const domain = process.env.DOMAIN || req.callbackurl
        //console.log(domain);

        const password = Buffer.from(`${process.env.BussinessShortCode}${process.env.MPESA_PASSKEY}${timestamp}`).toString('base64')
        const stkurl = 'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest'

        const body = {
          "BusinessShortCode": process.env.BusinessShortCode,
          "Password": password,
          "Timestamp": timestamp,
          "TransactionType": "CustomerPayBillOnline",
          "Amount": "2",
          "PartyA": phonenumber,
          "PartyB": process.env.BussinessShortCode,
          "PhoneNumber": phoneNumber,
          "CallBackURL": `${domain}/callbackURL`,
          "AccountReference": "CMT1234RT",
          "TransactionDesc": "Unlimited Internet"
        }

        //The STK Push
        const response = await axios.post(stkurl, body , {
            headers : {
                'Authorization' : `Bearer ${access_token}`,
                'Content-Type' : 'Application/json'
            }
        })
        
        const stkresponse = response.data;

        console.log(stkresponse);

        //Checking the status of the transaction

        const queryEndpoint = 'https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query'

        let resultCode , resultDesc

        if(stkresponse.ResponseCode = '0'){
            const requestID = stkresponse.CheckoutRequestID;

            const queryPayload = {
              "BusinessShortCode": process.env.BusinessShortCode,
              "Password": password,
              "Timestamp": timestamp,
              "CheckoutRequestID": requestID
            };

            const timer = setInterval(async () => {
              try {
                const status = await axios.post(queryEndpoint, queryPayload, {
                  headers: {
                    Authorization: `Bearer ${access_token}`,
                    'Content-Type': 'application/json'
                  }
                });

                resultCode = status.data.ResultCode;
                resultDesc = status.data.ResultDesc;

                console.log('Query response:', resultCode, resultDesc);

                if(resultCode === '0'){
                    res.render('success' , {
                        type : 'successful',
                        heading : 'Payment Request Successful',
                        desc : 'The payment request was processed successfully'
                    });

                    clearInterval(timer);

                }else if(resultCode === '1032'){
                    res.render ('failed' , {
                         type: "cancelled", 
                         heading: "Request cancelled by the User",
                         desc: "The user cancelled the request on their phone. Please try again and enter your pin to confirm payment"
                    });

                  clearInterval(timer);
                    
                }else if(resultCode === '1'){
                     res.render('failed', {
                        type: "failed", 
                        heading: "Request failed due to insufficient balance",
                        desc: "Please deposit funds on your M-PESA or use Overdraft(Fuliza) to complete the transaction"
                    });     
                 clearInterval(timer);
                }else {
                     res.render('failed', {
                        type: "failed", 
                        heading: "Payment request failed",
                        desc: `${resultDesc}. Please try again to complete the transaction`,
                        });
                  clearInterval(timer);
                }

               }catch(error){
                 console.error('Error in STK Push query:', error.response ? error.response.data : error.message);
               }
            }, 15000)

        }
    }catch(error){
         console.error("STK Push Error:", error.response?.data || error.message);
        const errorData = error.response?.data;
         console.log(errorData)
       const errorMessage = errorData.errorMessage;

        // console.log(errorMessage);
        res.render('failed', { 
            type: "failed", 
            heading: "Error sending the push request",
            desc: errorMessage}
        )
    }
})