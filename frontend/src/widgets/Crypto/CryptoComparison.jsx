import React, { useState, useEffect } from "react";
import '../../views/Style.css';

const CryptoComparison = ({
    market = "sda",
    symbol1 = "BTC-USD",
    symbol2 = "ETH-USD",
    refresh_rate = 600000
}) => {
    const [data, setData] = useState({});
    const [error, setError] = useState(null);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const instruments = [symbol1, symbol2];

    const fetchComparison = async () => {
        try {
            const url = `https://data-api.coindesk.com/index/cc/v1/latest/tick?market=${market}&instruments=${instruments.join(",")}`;
            console.log(url);
            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP Error ${res.status}`);

            const json = await res.json();
            const results = {};

            instruments.forEach(symbol => {
                const coin = json.Data[symbol];
                results[symbol] = {
                    value: coin?.VALUE_FLAG ? coin.VALUE.toFixed(2) : null,
                    flag: coin?.VALUE_FLAG || "N/A",
                    instrument: coin?.INSTRUMENT || symbol
                };
            });

            setData(results);
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        fetchComparison();
    }, [market, instruments, refreshTrigger]);


    useEffect(() => {
        if (refresh_rate > 0) {
            const interval = setInterval(() => setRefreshTrigger((t) => t + 1), refresh_rate);
            return () => clearInterval(interval);
        }
    }, [refresh_rate]);

    const compare = () => {
        if (Object.keys(data).length < 2) return null;

        const [first, second] = instruments;
        const firstVal = parseFloat(data[first]?.value);
        const secondVal = parseFloat(data[second]?.value);

        if (isNaN(firstVal) || isNaN(secondVal)) return "NaN";

        const diff = ((firstVal - secondVal) / secondVal) * 100;
        const winner = diff > 0 ? first : second;
        return `${winner} domine (${diff.toFixed(2)}%)`;
    };

    return (
        <div className="crypto-widget-container">
            <h2 className="crypto-title">Crypto Comparison</h2>
            {error && <p className="crypto-error">{error}</p>}

            {Object.keys(data).length ? (
                <div>
                    {instruments.map((sym) => (
                        <p key={sym} className={data[sym].flag === "UP" ? "crypto-price" : "crypto-error"}>
                            {sym} : {data[sym].value ? `${data[sym].value} ${data[sym].instrument}` : "N/A"}
                        </p>
                    ))}
                    <hr />
                    <p className="crypto-comparison-result">{compare()}</p>
                </div>
            ) : (
                <p className="crypto-loading">Loading comparison...</p>
            )}
        </div>
    );
};

export default CryptoComparison;
