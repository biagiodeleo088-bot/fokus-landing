// Riceve l'email dal modulo e manda due email con Resend:
// una a te (notifica) e una a chi si è iscritto (risposta automatica).
// La chiave segreta e la tua email NON sono qui: stanno nelle variabili di Vercel.

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ errore: 'Usa POST' });
  }

  const email = String((req.body && req.body.email) || '').trim();
  const emailValida = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 200;
  if (!emailValida) {
    return res.status(400).json({ errore: 'Email non valida' });
  }

  const invia = (dati) =>
    fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from: 'Fokus <onboarding@resend.dev>', ...dati }),
    });

  // 1. Notifica a te
  const notifica = await invia({
    to: process.env.MIO_EMAIL,
    reply_to: email,
    subject: 'Nuovo iscritto a Fokus',
    text: `Si è appena iscritto: ${email}`,
  });
  if (!notifica.ok) {
    console.error('Notifica non inviata:', await notifica.text());
    return res.status(500).json({ errore: 'Invio non riuscito' });
  }

  // 2. Risposta automatica a chi si è iscritto
  // (in modalità prova Resend la consegna solo alla tua email)
  const risposta = await invia({
    to: email,
    reply_to: process.env.MIO_EMAIL,
    subject: 'Grazie, sei nella lista di Fokus',
    text:
      'Ciao!\n\nGrazie per esserti iscritto. Ti avviseremo appena Fokus sarà disponibile.\n\n' +
      'Nota: Fokus è un progetto di prova per esercitarsi, non un\'app reale.\n\nIl team di Fokus',
  });
  if (!risposta.ok) {
    console.error('Risposta non inviata:', await risposta.text());
  }

  return res.status(200).json({ ok: true });
};