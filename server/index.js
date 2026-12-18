import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Razorpay from "razorpay";
import crypto from "node:crypto";
import admin from "firebase-admin";
dotenv.config();
const app=express();
app.use(cors({origin:process.env.APP_ORIGIN||"http://localhost:5173"}));
app.use(express.json());
let db=null;
try{
 const raw=process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
 if(raw){admin.initializeApp({credential:admin.credential.cert(JSON.parse(raw))});db=admin.firestore();}
}catch(e){console.error("Firebase Admin setup error:",e.message);}
const rz=process.env.RAZORPAY_KEY_ID&&process.env.RAZORPAY_KEY_SECRET?new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET}):null;
async function requireUser(req,res,next){
 try{
  const header=req.headers.authorization||"";
  if(!header.startsWith("Bearer "))return res.status(401).json({error:"Sign-in required."});
  if(!admin.apps.length)return res.status(503).json({error:"Authentication service is not configured."});
  req.authUser=await admin.auth().verifyIdToken(header.slice(7));
  next();
 }catch(e){return res.status(401).json({error:"Invalid sign-in token."});}
}
app.get("/health",(_,res)=>res.json({ok:true,paymentConfigured:Boolean(rz),databaseConfigured:Boolean(db)}));
app.post("/api/create-order",async(req,res)=>{
 try{
  const {uid}=req.body;if(!uid)return res.status(400).json({error:"Missing user ID"});
  if(!db||!rz)return res.status(503).json({error:"Payment service is not configured yet."});
  const order=await rz.orders.create({amount:100,currency:"INR",receipt:`raahi_${uid.slice(0,12)}_${Date.now()}`,notes:{uid,plan:"annual_membership"}});
  res.json({orderId:order.id,amount:order.amount,keyId:process.env.RAZORPAY_KEY_ID});
 }catch(e){res.status(500).json({error:"Unable to create payment order."});}
});
app.post("/api/verify-payment",async(req,res)=>{
 try{
  const {razorpay_order_id,razorpay_payment_id,razorpay_signature,uid}=req.body;
  if(!db||!process.env.RAZORPAY_KEY_SECRET)return res.status(503).json({error:"Payment verification is not configured."});
  const expected=crypto.createHmac("sha256",process.env.RAZORPAY_KEY_SECRET).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
  if(!crypto.timingSafeEqual(Buffer.from(expected),Buffer.from(razorpay_signature||"")))return res.status(400).json({error:"Invalid payment signature."});
  const expiresAt=new Date(Date.now()+365*24*60*60*1000);
  await db.collection("users").doc(uid).set({membershipActive:true,membershipExpiresAt:admin.firestore.Timestamp.fromDate(expiresAt),lastPaymentId:razorpay_payment_id,plan:"annual_1_inr"},{merge:true});
  res.json({ok:true,expiresAt:expiresAt.toISOString()});
 }catch(e){res.status(500).json({error:"Could not verify payment."});}
});
app.post("/api/razorpay-webhook",express.raw({type:"application/json"}),async(req,res)=>{
 const secret=process.env.RAZORPAY_WEBHOOK_SECRET;if(!secret)return res.status(503).send("Webhook not configured");
 const sig=req.headers["x-razorpay-signature"];const expected=crypto.createHmac("sha256",secret).update(req.body).digest("hex");
 if(sig!==expected)return res.status(400).send("Invalid signature");
 const event=JSON.parse(req.body.toString());
 if(event.event==="payment.captured"&&db){const p=event.payload.payment.entity;const uid=p.notes?.uid;if(uid){const expiresAt=new Date(Date.now()+365*86400000);await db.collection("users").doc(uid).set({membershipActive:true,membershipExpiresAt:admin.firestore.Timestamp.fromDate(expiresAt),lastPaymentId:p.id,plan:"annual_1_inr"},{merge:true});}}
 res.json({received:true});
});
app.listen(process.env.PORT||4242,()=>console.log(`RAAHI API listening on ${process.env.PORT||4242}`));
