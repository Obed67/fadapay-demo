import * as brevo from "@getbrevo/brevo";

// Configuration Brevo (Sendinblue)
function createBrevoClient() {
  const apiInstance = new brevo.TransactionalEmailsApi();
  const apiKey = apiInstance.authentications["apiKey"];
  apiKey.apiKey = process.env.BREVO_API_KEY;
  return apiInstance;
}

// Configuration pour nodemailer (optionnel)
async function sendWithNodemailer(transporter, mailOptions) {
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("✅ Email envoyé (Nodemailer):", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("❌ Erreur envoi email (Nodemailer):", error);
    return { success: false, error: error.message };
  }
}

// Template HTML du reçu
export function generateReceiptHTML(transaction) {
  const {
    id,
    amount,
    currency,
    status,
    customerName,
    customerEmail,
    paymentMode,
    date,
  } = transaction;

  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
        }
        .container {
            background-color: white;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            border-bottom: 3px solid #4F46E5;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .header h1 {
            color: #4F46E5;
            margin: 0;
            font-size: 28px;
        }
        .success-badge {
            background: linear-gradient(135deg, #10B981 0%, #059669 100%);
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            display: inline-block;
            margin: 20px 0;
            font-weight: bold;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 15px 0;
            border-bottom: 1px solid #e5e7eb;
        }
        .info-label {
            font-weight: bold;
            color: #6b7280;
        }
        .info-value {
            color: #111827;
            font-weight: 600;
        }
        .amount-section {
            background: linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%);
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            text-align: center;
        }
        .amount {
            font-size: 36px;
            font-weight: bold;
            color: #4F46E5;
            margin: 10px 0;
        }
        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 2px solid #e5e7eb;
            color: #6b7280;
            font-size: 14px;
        }
        .payment-mode {
            display: inline-block;
            background-color: #DBEAFE;
            color: #1E40AF;
            padding: 5px 15px;
            border-radius: 15px;
            font-size: 14px;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎉 Reçu de Paiement</h1>
            <div class="success-badge">✓ PAIEMENT RÉUSSI</div>
        </div>

        <div class="amount-section">
            <div style="font-size: 14px; color: #6b7280; margin-bottom: 5px;">
                Montant payé
            </div>
            <div class="amount">${amount.toLocaleString()} ${currency}</div>
        </div>

        <div class="info-row">
            <span class="info-label">Transaction ID</span>
            <span class="info-value">#${id}</span>
        </div>

        <div class="info-row">
            <span class="info-label">Client</span>
            <span class="info-value">${customerName}</span>
        </div>

        <div class="info-row">
            <span class="info-label">Email</span>
            <span class="info-value">${customerEmail}</span>
        </div>

        <div class="info-row">
            <span class="info-label">Mode de paiement</span>
            <span class="info-value">
                <span class="payment-mode">${paymentMode.toUpperCase()}</span>
            </span>
        </div>

        <div class="info-row">
            <span class="info-label">Date</span>
            <span class="info-value">${date}</span>
        </div>

        <div class="info-row">
            <span class="info-label">Statut</span>
            <span class="info-value" style="color: #10B981;">✓ ${status}</span>
        </div>

        <div class="footer">
            <p>Merci d'avoir utilisé notre service de paiement !</p>
            <p style="font-size: 12px; color: #9ca3af; margin-top: 10px;">
                Ce reçu a été généré automatiquement par FedaPay Demo<br>
                En cas de questions, contactez-nous.
            </p>
        </div>
    </div>
</body>
</html>
  `;
}

// Fonction pour envoyer le reçu par email avec Brevo
export async function sendPaymentReceipt(transactionData) {
  try {
    // Vérifier que la clé API Brevo est configurée
    const brevoApiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL;

    if (!brevoApiKey || brevoApiKey === "votre-cle-api-brevo-ici") {
      console.log("⚠️ BREVO_API_KEY non configurée - email non envoyé");
      return {
        success: false,
        error: "Brevo non configuré",
        message:
          "Allez sur https://app.brevo.com/ → Settings → API Keys pour obtenir votre clé API (xkeysib-...)",
      };
    }

    if (!senderEmail || !senderEmail.includes("@")) {
      console.log("⚠️ BREVO_SENDER_EMAIL invalide - email non envoyé");
      return {
        success: false,
        error: "Email expéditeur invalide",
      };
    }

    // Vérifier que c'est bien une clé API et non SMTP
    if (brevoApiKey.startsWith("xsmtpsib-")) {
      console.error(
        "❌ Vous utilisez une clé SMTP. Il faut une clé API (xkeysib-...)"
      );
      return {
        success: false,
        error: "Mauvais type de clé",
        message:
          "Vous avez fourni une clé SMTP (xsmtpsib-...). Allez dans Settings → API Keys (pas SMTP) et créez une clé API (xkeysib-...)",
      };
    }

    console.log("📧 Envoi email via Brevo...");

    const apiInstance = createBrevoClient();

    const sendSmtpEmail = new brevo.SendSmtpEmail();
    sendSmtpEmail.subject = `✅ Reçu de paiement - Transaction #${transactionData.id}`;
    sendSmtpEmail.htmlContent = generateReceiptHTML(transactionData);
    sendSmtpEmail.sender = {
      name: process.env.BREVO_SENDER_NAME || "FedaPay Demo",
      email: senderEmail,
    };
    sendSmtpEmail.to = [
      {
        email: transactionData.customerEmail,
        name: transactionData.customerName,
      },
    ];
    sendSmtpEmail.replyTo = {
      email: senderEmail,
      name: process.env.BREVO_SENDER_NAME || "FedaPay Demo",
    };

    const data = await apiInstance.sendTransacEmail(sendSmtpEmail);
    console.log("✅ Email envoyé via Brevo:", data.messageId);
    return { success: true, messageId: data.messageId, provider: "brevo" };
  } catch (error) {
    console.error("❌ Erreur envoi email:", error.message);

    // Messages d'erreur plus clairs
    let errorMsg = error.message;
    if (error.response?.status === 401) {
      errorMsg =
        "Clé API Brevo invalide. Vérifiez que vous avez copié la bonne clé (xkeysib-...) depuis Settings → API Keys";
    } else if (error.response?.status === 400) {
      errorMsg =
        "Données email invalides. Vérifiez l'email expéditeur dans Senders & IP";
    }

    return { success: false, error: errorMsg };
  }
}
