import express from 'express';

const app = express();

app.use(express.json())

export const callback = express.Router();

callback.post('/callbackURL' , (req, res) => {
    const result = req.body;
    console.log(`Safaricom callback recieved :`)
    console.log(JSON.stringify(result, null, 2));


    res.status(200).json({
        message : 'Callback Recieved Successfully',
        success: true
    })
})