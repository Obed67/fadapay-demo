import { NextResponse } from "next/server";
import { FedaPay, Transaction } from "fedapay";
import { sendPaymentReceipt } from "@/lib/email";

// GET - Redirection après paiement (callback URL)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const transactionId = searchParams.get("id");
    const status = searchParams.get("status");

    console.log("📨 Callback GET reçu:", { transactionId, status });

    // Si paiement réussi, vous pouvez envoyer un email personnalisé (OPTIONNEL)
    // FedaPay envoie déjà un email automatiquement
    if (
      status === "approved" ||
      status === "transferred" ||
      status === "completed"
    ) {
      // DÉSACTIVÉ : Laissez FedaPay gérer les emails
      // Activez uniquement si vous voulez un email SUPPLÉMENTAIRE personnalisé
      const SEND_CUSTOM_EMAIL = true; // ✅ ACTIVÉ - Envoie un email personnalisé en plus de celui de FedaPay

      if (SEND_CUSTOM_EMAIL) {
        try {
          const apiKey = process.env.FEDAPAY_API_KEY;
          if (apiKey) {
            FedaPay.setApiKey(apiKey);
            FedaPay.setEnvironment("sandbox");

            const transaction = await Transaction.retrieve(transactionId);

            const transactionData = {
              id: transaction.id,
              amount: transaction.amount,
              currency: "XOF",
              status: "Approuvé",
              customerName: transaction.customer?.firstname || "Client",
              customerEmail:
                transaction.customer?.email || process.env.BREVO_SENDER_EMAIL,
              paymentMode: transaction.mode || "Mobile Money",
              date: new Date().toLocaleString("fr-FR"),
            };

            const emailResult = await sendPaymentReceipt(transactionData);

            if (emailResult.success) {
              console.log("✅ Email personnalisé envoyé");
            }
          }
        } catch (error) {
          console.error("⚠️ Erreur email personnalisé:", error.message);
        }
      } else {
        console.log("ℹ️ Email FedaPay utilisé (email personnalisé désactivé)");
      }

      return NextResponse.redirect(
        new URL(`/payment/success?transaction_id=${transactionId}`, request.url)
      );
    } else {
      return NextResponse.redirect(
        new URL(
          `/payment/failed?transaction_id=${transactionId}&status=${status}`,
          request.url
        )
      );
    }
  } catch (error) {
    console.error("❌ Erreur callback GET:", error);
    return NextResponse.redirect(new URL("/payment/failed", request.url));
  }
}

// POST - Webhook FedaPay (notifications asynchrones)
export async function POST(request) {
  try {
    const body = await request.json();
    console.log("📬 Webhook POST reçu:", JSON.stringify(body, null, 2));

    // Configuration FedaPay
    const apiKey = process.env.FEDAPAY_API_KEY;
    if (!apiKey) {
      console.error("❌ FEDAPAY_API_KEY non configurée");
      return NextResponse.json(
        { error: "Configuration manquante" },
        { status: 500 }
      );
    }

    FedaPay.setApiKey(apiKey);
    FedaPay.setEnvironment("sandbox");

    // Traiter les événements webhook
    const eventType = body.type;
    const entity = body.entity;

    if (entity && entity.id) {
      console.log("🔍 Vérification transaction:", entity.id);

      try {
        const transaction = await Transaction.retrieve(entity.id);
        console.log("✅ Transaction récupérée:", {
          id: transaction.id,
          status: transaction.status,
          amount: transaction.amount,
        });

        // Traiter selon le type d'événement
        switch (eventType) {
          case "transaction.approved":
            console.log("✅ Transaction approuvée:", transaction.id);

            // OPTIONNEL : Envoyer un email personnalisé supplémentaire
            // FedaPay envoie déjà ses propres emails
            const SEND_WEBHOOK_EMAIL = true; // ✅ ACTIVÉ - Envoie un email via webhook

            if (SEND_WEBHOOK_EMAIL) {
              try {
                const transactionData = {
                  id: transaction.id,
                  amount: transaction.amount,
                  currency: "XOF",
                  status: "Approuvé",
                  customerName: transaction.customer?.firstname || "Client",
                  customerEmail:
                    transaction.customer?.email ||
                    process.env.BREVO_SENDER_EMAIL,
                  paymentMode: transaction.mode || "Mobile Money",
                  date: new Date().toLocaleString("fr-FR"),
                };

                const emailResult = await sendPaymentReceipt(transactionData);
                console.log(
                  "📧 Email webhook:",
                  emailResult.success ? "✅" : "❌"
                );
              } catch (emailError) {
                console.error("⚠️ Erreur email webhook:", emailError.message);
              }
            } else {
              console.log("ℹ️ Webhook: Email FedaPay utilisé");
            }
            break;
          case "transaction.declined":
            console.log("❌ Transaction refusée:", transaction.id);
            break;
          case "transaction.canceled":
            console.log("⚠️ Transaction annulée:", transaction.id);
            break;
          default:
            console.log("ℹ️ Événement:", eventType);
        }
      } catch (error) {
        console.error("❌ Erreur récupération transaction:", error.message);
      }
    }

    return NextResponse.json({ received: true, event: eventType });
  } catch (error) {
    console.error("❌ Erreur webhook POST:", error);
    return NextResponse.json(
      { error: "Erreur traitement webhook" },
      { status: 500 }
    );
  }
}
