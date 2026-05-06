import express from  'express';
import dotenv from 'dotenv'
import bodyParser from 'body-parser';
import path , {dirname} from 'path';
import { fileURLToPath } from 'url';
import { router } from './controllers/lipanampesa.js';
import { callback } from './controllers/lipacallback.js';



const app = express();

const PORT = process.env.URI || 8080

const __filename = fileURLToPath(import.meta.url);
const __dirname =  dirname(__filename);

app.use(bodyParser.urlencoded({extended : true}));
app.use(bodyParser.json())
app.use(express.json());

app.use(router);
app.use(callback)


app.use('/static', express.static(path.join(__dirname , 'public')))
app.set('view engine' , 'ejs');
app.set('views' , path.join(__dirname , 'views'))



app.get('/' , async(req, res) =>{
    res.render('payment', {failedmessage : null , successmessage : null})

})

app.get('/dashboard' , (req, res) => {
    res.render('dashboard')
})


app.listen(PORT , ()=>{
    console.log(`Server is Running on ${PORT}`)
})

