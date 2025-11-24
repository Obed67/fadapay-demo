"use client";

import { useState } from "react";
import Link from "next/link";

export default function CheckoutPage() {
  const [amount, setAmount] = useState(1000);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [paymentMode, setPaymentMode] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handlePay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!paymentMode) {
      alert("Veuillez sélectionner un moyen de paiement");
      return;
    }

    if (!customerEmail || !customerEmail.includes("@")) {
      alert("Veuillez entrer une adresse email valide");
      return;
    }

    if (!phoneNumber || phoneNumber.trim().length < 8) {
      alert("Veuillez entrer un numéro de téléphone valide");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          name: customerName,
          email: customerEmail,
          phone: phoneNumber,
          mode: paymentMode,
        }),
      });

      const data = await res.json();

      if (data.success && data.url) {
        // Redirection vers la page de paiement FedaPay
        window.location.href = data.url;
      } else {
        alert(`Erreur: ${data.details || data.error}`);
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Erreur:", error);
      alert("Erreur de connexion au serveur");
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <Link
            href="/"
            className="inline-block mb-4 text-blue-600 hover:text-blue-700 dark:text-blue-400"
          >
            ← Retour à l&apos;accueil
          </Link>
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Paiement FedaPay
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Remplissez le formulaire pour continuer
          </p>
        </div>

        {/* Payment Form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          <form onSubmit={handlePay} className="space-y-6">
            {/* Customer Name Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                Nom complet *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all"
                placeholder="Entrez votre nom"
              />
            </div>

            {/* Customer Email Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                Email (pour recevoir la facture) *
              </label>
              <input
                type="email"
                required
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all"
                placeholder="votre-email@exemple.com"
              />
            </div>

            {/* Phone Number Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                {paymentMode === "mtn" || paymentMode === "moov"
                  ? "Numéro Mobile Money *"
                  : paymentMode === "card"
                  ? "Numéro de téléphone *"
                  : "Numéro de téléphone *"}
              </label>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all"
                placeholder={
                  paymentMode === "mtn" || paymentMode === "moov"
                    ? "+229 XX XX XX XX"
                    : "+229 XX XX XX XX"
                }
              />
              {(paymentMode === "mtn" || paymentMode === "moov") && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Le numéro qui recevra la demande de paiement
                </p>
              )}
            </div>

            {/* Amount Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                Montant (FCFA)
              </label>
              <div className="relative">
                <input
                  type="number"
                  required
                  min="100"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white transition-all"
                  placeholder="1000"
                />
                <span className="absolute right-4 top-3 text-gray-500 dark:text-gray-400 font-semibold">
                  FCFA
                </span>
              </div>
            </div>

            {/* Payment Mode Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">
                Moyen de paiement *
              </label>
              <div className="grid grid-cols-2 gap-3">
                {/* MTN Mobile Money */}
                <button
                  type="button"
                  onClick={() => setPaymentMode("mtn")}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    paymentMode === "mtn"
                      ? "border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20"
                      : "border-gray-200 dark:border-gray-600 hover:border-yellow-300 dark:hover:border-yellow-700"
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-yellow-500 flex items-center justify-center text-white font-bold text-xl">
                      M
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      MTN Money
                    </span>
                  </div>
                </button>

                {/* Moov Money */}
                <button
                  type="button"
                  onClick={() => setPaymentMode("moov")}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    paymentMode === "moov"
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                      : "border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-700"
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xl">
                      M
                    </div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      Moov Money
                    </span>
                  </div>
                </button>

                {/* Carte Bancaire */}
                <button
                  type="button"
                  onClick={() => setPaymentMode("card")}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    paymentMode === "card"
                      ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                      : "border-gray-200 dark:border-gray-600 hover:border-purple-300 dark:hover:border-purple-700"
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="text-3xl">💳</div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      Carte
                    </span>
                  </div>
                </button>

                {/* Autres */}
                <button
                  type="button"
                  onClick={() => setPaymentMode("other")}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    paymentMode === "other"
                      ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                      : "border-gray-200 dark:border-gray-600 hover:border-green-300 dark:hover:border-green-700"
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="text-3xl">🏦</div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
                      Autre
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Amount Preview */}
            <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 dark:text-gray-300 font-medium">
                  Total à payer :
                </span>
                <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                  {amount.toLocaleString()} FCFA
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Traitement en cours...
                </span>
              ) : (
                "Payer avec FedaPay 💳"
              )}
            </button>
          </form>

          {/* Payment Methods */}
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-center text-sm text-gray-600 dark:text-gray-400 mb-4">
              Modes de paiement acceptés
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <div className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm font-medium">
                📱 Mobile Money
              </div>
              <div className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm font-medium">
                💳 Carte bancaire
              </div>
              <div className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm font-medium">
                🏦 Virement
              </div>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            🔒 Paiement sécurisé par{" "}
            <span className="font-semibold">FedaPay</span>
          </p>
        </div>
      </div>
    </div>
  );
}
