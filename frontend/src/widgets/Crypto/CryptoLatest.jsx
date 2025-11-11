import React, { useState, useEffect } from "react";
import '../../views/Style.css'

const CryptoLatest = ({ market = "sda", instruments = "XRX-USD", refresh_rate = 600000 }) => {
  const [price, setPrice] = useState(null);
  const [error, setError] = useState(null);
  const [evolution, setEvolution] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchCrypto = async () => {
    try {
      const res = await fetch(`https://data-api.coindesk.com/index/cc/v1/latest/tick?market=${market}&instruments=${instruments}`);
      if (!res.ok) throw new Error(`HTTP Error ${res.status}`);
      const json = await res.json();
      const coin = json.Data[instruments];
      // const val = (coin.VALUE_FLAG) (coin.VALUE).toFixed(2) (coin.INSTRUMENT)|| "N/A";
      const val = coin?.VALUE_FLAG  ? `${coin.VALUE.toFixed(2)} ${coin.INSTRUMENT || ''}`  : 'N/A';

      // if (coin?.VALUE_FLAG) {
      //   const cssClass = coin.VALUE_FLAG === "UP" ? "crypto-price" : "crypto-error";
      //   setEvolution(cssClass);
      // }

      if (coin?.VALUE_FLAG) {
        const cssClass = coin.VALUE_FLAG === "UP" ? "crypto-price" : "crypto-error";
        setEvolution(cssClass);
      }   

      setPrice(val);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchCrypto();
  }, [market, instruments, refreshTrigger]);

  useEffect(() => {
    if (refresh_rate > 0) {
      const interval = setInterval(() => setRefreshTrigger((t) => t + 1), refresh_rate);
      return () => clearInterval(interval);
    }
  }, [refresh_rate]);

  return (
    <div className="crypto-widget-container">
      <h2 className="crypto-title">
        {instruments} – Latest Price
      </h2>
      {error && <p className="crypto-error">{error}</p>}
      {price ? (
        <p className={`${evolution}`}>{price}</p>
      ) : (
        <p className="crypto-loading">Loading price...</p>
      )}
    </div>
  );
};

export default CryptoLatest;