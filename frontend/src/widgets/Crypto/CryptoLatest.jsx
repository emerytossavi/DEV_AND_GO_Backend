import React, { useState, useEffect } from "react";

const CryptoLatest = ({ market = "sda", symbol = "BTC-USD", refresh_rate = 600000 }) => {
  const [price, setPrice] = useState(null);
  const [error, setError] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchCrypto = async () => {
    try {
      const res = await fetch(`https://data-api.coindesk.com/index/cc/v1/latest/tick?market=${market}&instruments=${symbol}`);
      if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
      const json = await res.json();
      const coin = json.data[symbol];
      setPrice(coin?.c || "N/A");
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchCrypto();
  }, [market, symbol, refreshTrigger]);

  useEffect(() => {
    if (refresh_rate > 0) {
      const interval = setInterval(() => setRefreshTrigger((t) => t + 1), refresh_rate);
      return () => clearInterval(interval);
    }
  }, [refresh_rate]);

  return (
    <div className="w-full max-w-md bg-[#141423] text-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4 text-orange-400">
        {symbol} – Latest Price
      </h2>
      {error && <p className="text-red-400">{error}</p>}
      {price ? (
        <p className="text-4xl font-semibold text-green-400">{price}</p>
      ) : (
        <p className="text-gray-400">Loading price...</p>
      )}
    </div>
  );
};

export default CryptoLatest;
