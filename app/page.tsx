import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <div className="inline-block mb-6 px-6 py-2 bg-blue-100 dark:bg-blue-900 rounded-full">
              <span className="text-blue-600 dark:text-blue-300 font-semibold text-sm">
                🚀 Démo FedaPay
              </span>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Paiements en ligne simplifiés
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
              Intégrez facilement les paiements mobiles et en ligne avec
              FedaPay. Acceptez les paiements par Mobile Money, cartes bancaires
              et plus encore.
            </p>
            <Link
              href="/checkout"
              className="inline-block px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              Essayer maintenant →
            </Link>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-shadow">
              <div className="text-4xl mb-4">💳</div>
              <h3 className="text-xl font-bold mb-2 text-gray-800 dark:text-white">
                Paiements sécurisés
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Transactions cryptées et conformes aux normes PCI-DSS
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-shadow">
              <div className="text-4xl mb-4">📱</div>
              <h3 className="text-xl font-bold mb-2 text-gray-800 dark:text-white">
                Mobile Money
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Support de MTN, Moov, et autres opérateurs africains
              </p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg hover:shadow-2xl transition-shadow">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold mb-2 text-gray-800 dark:text-white">
                Intégration rapide
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                API simple et documentation complète
              </p>
            </div>
          </div>

          {/* CTA Section */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-center text-white">
            <h2 className="text-3xl font-bold mb-4">Prêt à commencer ?</h2>
            <p className="mb-6 text-blue-100">
              Testez notre intégration de paiement maintenant
            </p>
            <Link
              href="/checkout"
              className="inline-block px-8 py-3 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transform hover:scale-105 transition-all duration-200"
            >
              Aller au paiement
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
