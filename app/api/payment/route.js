import { NextResponse } from "next/server";
import { FedaPay, Transaction } from "fedapay";

export async function POST(request) {
  try {
    const { amount, name, email, phone, mode } = await request.json();

    // Validation des données
    if (!amount || amount < 100) {
      return NextResponse.json(
        { error: "Le montant doit être au moins 100 FCFA" },
        { status: 400 }
      );
    }

    if (!name || name.trim() === "") {
      return NextResponse.json({ error: "Le nom est requis" }, { status: 400 });
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Email valide requis" },
        { status: 400 }
      );
    }

    if (!phone || phone.trim().length < 8) {
      return NextResponse.json(
        { error: "Numéro de téléphone valide requis" },
        { status: 400 }
      );
    }

    if (!mode || mode.trim() === "") {
      return NextResponse.json(
        { error: "Le moyen de paiement est requis" },
        { status: 400 }
      );
    }

    // Mapper les modes de paiement pour FedaPay
    const modeMapping = {
      mtn: "mtn",
      moov: "moov",
      card: "card",
      other: "mtn", // Par défaut MTN pour "autre"
    };

    const fedapayMode = modeMapping[mode] || "mtn";

    // Configuration FedaPay
    const apiKey = process.env.FEDAPAY_API_KEY;

    if (!apiKey) {
      console.error("❌ FEDAPAY_API_KEY non configurée");
      return NextResponse.json(
        { error: "Configuration API manquante" },
        { status: 500 }
      );
    }

    // Vérifier le format de la clé
    const isValidKey =
      apiKey.startsWith("sk_sandbox_") ||
      apiKey.startsWith("pk_sandbox_") ||
      apiKey.startsWith("sk_live_") ||
      apiKey.startsWith("pk_live_");

    if (!isValidKey) {
      console.error("❌ Format de clé API invalide");
      return NextResponse.json(
        { error: "Configuration API invalide" },
        { status: 500 }
      );
    }

    // Configuration FedaPay
    FedaPay.setApiKey(apiKey);
    FedaPay.setEnvironment("sandbox"); // Forcer le mode sandbox

    console.log("✅ Configuration FedaPay:", {
      environment: "sandbox",
      keyPrefix: apiKey.substring(0, 12) + "...",
    });

    // Préparation des données client
    const [firstname, ...lastnameParts] = name.trim().split(" ");
    const lastname = lastnameParts.join(" ") || "Client";

    // Nettoyer le numéro de téléphone (enlever espaces et tirets)
    const cleanPhone = phone.replace(/[\s\-]/g, "");

    // Création de la transaction selon la documentation FedaPay
    const transactionData = {
      description: `Paiement ${amount} FCFA - ${fedapayMode.toUpperCase()}`,
      amount: parseInt(amount),
      currency: { iso: "XOF" },
      callback_url: `${
        process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001"
      }/api/payment/callback`,
      customer: {
        firstname: firstname,
        lastname: lastname,
        email: email,
        phone_number: {
          number: cleanPhone,
          country: "BJ", // Bénin par défaut
        },
      },
    };

    console.log("📝 Création transaction:", {
      amount: transactionData.amount,
      currency: transactionData.currency.iso,
      mode: fedapayMode,
      customer: transactionData.customer.firstname,
      email: email,
      phone: cleanPhone,
    });

    // Créer la transaction
    const transaction = await Transaction.create(transactionData);

    console.log("✅ Transaction créée:", transaction.id);

    // Générer le token de paiement
    const token = await transaction.generateToken();

    console.log("✅ Token généré:", token.token);

    return NextResponse.json({
      success: true,
      url: token.url,
      token: token.token,
      transaction_id: transaction.id,
      mode: fedapayMode,
    });
  } catch (error) {
    console.error("❌ Erreur complète:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });

    // Messages d'erreur plus détaillés
    let errorMessage = "Erreur lors de la création du paiement";
    let errorDetails = error.message;

    if (error.response?.data) {
      errorDetails = JSON.stringify(error.response.data);
    }

    if (error.message?.includes("401")) {
      errorMessage = "Erreur d'authentification FedaPay";
      errorDetails =
        "Clé API invalide. Veuillez vérifier votre clé secrète (sk_sandbox_...) dans le Dashboard FedaPay";
    } else if (error.message?.includes("400")) {
      errorMessage = "Données de transaction invalides";
    } else if (
      error.message?.includes("network") ||
      error.message?.includes("ECONNREFUSED")
    ) {
      errorMessage = "Erreur de connexion à FedaPay";
      errorDetails = "Impossible de contacter les serveurs FedaPay";
    }

    return NextResponse.json(
      {
        error: errorMessage,
        details: errorDetails,
      },
      { status: 500 }
    );
  }
}
