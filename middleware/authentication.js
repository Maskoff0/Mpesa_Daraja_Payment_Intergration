import express from 'express';
import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config()
const app = express()

const url = 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials'
const auth = Buffer.from(`${process.env.CONSUMER_KEY}:${process.env.CONSUMER_SECRET}`).toString('base64');

export async function authToken(req , res , next){
    try{
        const response = await axios.get(url , {
            headers : {
                Authorization : `Basic ${auth}`
            }
        })
        req.authData = response.data.access_token;

        next()
    }catch(error){
        console.error('Authentication Error :' , error)

         if (axios.isAxiosError(error)) {
            if (error.response && error.response.status === 400) {
                return res.status(400).json({ error: "Request Failed: Invalid Authentication Details", details: error.message });
            } else {
                return res.status(500).json({ error: "Error fetching data", details: error.message });
            }
        } else {
            return res.status(500).json({ error: "Internal Server Error", details: error.message });
        }

    }
}