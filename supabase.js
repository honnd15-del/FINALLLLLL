import Stripe from 'stripe';
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
export async function POST(req){
 try{
  const {participantId,participantName,amountCents,donorName}=await req.json();
  if(!participantId||!participantName||!Number.isInteger(amountCents)||amountCents<100) return Response.json({error:'Invalid donation.'},{status:400});
  const base=process.env.NEXT_PUBLIC_SITE_URL||new URL(req.url).origin;
  const session=await stripe.checkout.sessions.create({mode:'payment',payment_method_types:['card'],line_items:[{price_data:{currency:'usd',unit_amount:amountCents,product_data:{name:`Fundraiser contribution — ${participantName}`}},quantity:1}],metadata:{participant_id:participantId,participant_name:participantName,donor_name:(donorName||'Anonymous').slice(0,100)},success_url:`${base}/?paid=1`,cancel_url:`${base}/?canceled=1`});
  return Response.json({url:session.url});
 }catch(e){console.error(e); return Response.json({error:'Checkout could not be created.'},{status:500})}
}
