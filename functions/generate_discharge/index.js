// functions/generate_discharge/index.js
// Serverless example (Express). Adapt for Vercel, Netlify or Supabase Functions.

const express = require('express');
const puppeteer = require('puppeteer');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(express.json());

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY');
}
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

app.post('/generate-discharge', async (req, res) => {
  try {
    const { payment_id } = req.body;
    if (!payment_id) return res.status(400).json({ error: 'payment_id is required' });

    const { data, error: pErr } = await supabase
      .from('payments')
      .select('*, members:member_id(first_name,last_name), cooperatives:coop_id(name)')
      .eq('id', payment_id)
      .single();

    if (pErr || !data) return res.status(404).json({ error: 'Payment not found', details: pErr });

    const payment = data;
    // Build HTML template
    const html = `
      <html><body style="font-family: Arial, sans-serif;">
        <h1>Décharge de paiement</h1>
        <p><strong>Coop:</strong> ${payment.cooperatives.name}</p>
        <p><strong>Membre:</strong> ${payment.members.first_name} ${payment.members.last_name}</p>
        <p><strong>Montant:</strong> ${payment.amount} </p>
        <p><strong>Date:</strong> ${payment.payment_date}</p>
        <hr>
        <p>Je soussigné(e) certifie avoir reçu le montant ci-dessus.</p>
      </body></html>
    `;

    const browser = await puppeteer.launch({ args: ['--no-sandbox'] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdfBuffer = await page.pdf({ format: 'A4' });
    await browser.close();

    const filePath = `discharges/${payment.coop_id}/${payment_id}.pdf`;
    const { error: uploadError } = await supabase.storage
      .from('discharges')
      .upload(filePath, pdfBuffer, { contentType: 'application/pdf', upsert: true });

    if (uploadError) throw uploadError;

    const { data: publicURLData } = supabase.storage.from('discharges').getPublicUrl(filePath);
    const publicURL = publicURLData.publicUrl || publicURLData?.public_url || publicURLData?.publicURL;

    const { error: insertErr } = await supabase.from('discharges').insert([{
      coop_id: payment.coop_id,
      member_id: payment.member_id,
      payment_id: payment_id,
      pdf_url: publicURL,
      metadata: { generated_by: 'system' }
    }]);

    if (insertErr) throw insertErr;

    res.json({ pdf_url: publicURL });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || err.toString() });
  }
});

// Start server when run standalone (for local testing)
if (require.main === module) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Server listening on ${port}`));
}

module.exports = app;
