import 'server-only';

export const urlSite = () => (process.env.APP_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')).replace(/\/$/, '');

export async function envoyerEmail(a: string, sujet: string, texte: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) { console.log(`[email non envoyé, RESEND_API_KEY absent] à ${a} : ${sujet}\n${texte}`); return false; }
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || 'Creative Hub <onboarding@resend.dev>', to: [a], subject: sujet, text: texte })
    });
    return r.ok;
  } catch (e) { console.error('Email', e); return false; }
}

export async function envoyerWhatsApp(numero: string, texte: string): Promise<boolean> {
  const token = process.env.WHATSAPP_TOKEN, phoneId = process.env.WHATSAPP_PHONE_ID;
  const to = numero.replace(/[^0-9]/g, '');
  if (!token || !phoneId || !to) { console.log(`[WhatsApp non envoyé, configuration absente] à ${numero} : ${texte}`); return false; }
  try {
    const r = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: texte } })
    });
    return r.ok;
  } catch (e) { console.error('WhatsApp', e); return false; }
}

/** Prévient le demandeur sur le canal qu'il a choisi. */
export async function prevenirDemandeur(d: { contactMode: 'whatsapp' | 'email'; contact: string; nom: string; token: string }, message: string) {
  const prenom = d.nom.split(' ')[0] || '';
  const texte = `Bonjour ${prenom},\n${message}\n\nSuivre votre demande : ${urlSite()}/suivi/${d.token}\n\nCreative Hub · Africa Life Word Mission`;
  return d.contactMode === 'email' ? envoyerEmail(d.contact, 'Votre demande Creative Hub', texte) : envoyerWhatsApp(d.contact, texte);
}

/** Lien wa.me pour qu'un coordinateur écrive lui-même si l'API WhatsApp n'est pas configurée. */
export function lienWhatsApp(numero: string, texte: string) {
  return `https://wa.me/${numero.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(texte)}`;
}
