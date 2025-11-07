import React, { useState, useEffect } from "react";
import '../../views/Style.css'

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
    <div className="crypto-widget-container">
      <h2 className="crypto-title">
        {symbol} – Latest Price
      </h2>
      {error && <p className="crypto-error">{error}</p>}
      {price ? (
        <p className="crypto-price">{price}</p>
      ) : (
        <p className="crypto-loading">Loading price...</p>
      )}
    </div>
  );
};

export default CryptoLatest;