// App.jsx
import React, { useState } from "react";

const App = () => {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("");
  const [insights, setInsights] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const displayInsights = (data) => {
    const formatter = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    });

    const totalSales = data.totalSales ?? 0;
    const totalDiscount = data.totalDiscount ?? 0;
    const averageDiscount = data.averageDiscount ?? 0;
    const totalNetGain = data.totalNetGain ?? 0;
    const totalAppCommission = data.totalAppCommission ?? 0;
    const costOfSalesPercent = data.costOfSalesPercent ?? 0;
    const averageNetProfitPerOrder = data.averageNetProfitPerOrder ?? 0;
    const processedOrdersCount = data.processedOrdersCount ?? 0;

    const orderStatusBreakdown = data.orderStatusBreakdown ?? {};
    const paymentModeBreakdown = data.paymentModeBreakdown ?? {};

    setInsights({
      totalSales,
      totalDiscount,
      averageDiscount,
      totalNetGain,
      totalAppCommission,
      costOfSalesPercent,
      averageNetProfitPerOrder,
      processedOrdersCount,
      orderStatusBreakdown,
      paymentModeBreakdown,
      formatter,
    });
  };

  const uploadAndAnalyse = async () => {
    if (!file) return alert("Please select a file first");

    setStatus("⏳ Requesting presigned URL...\n");
    setInsights(null);

    try {
      // 1️⃣ Request presigned URL
      const presignRes = await fetch(
        "https://4hj5g8if16.execute-api.ap-south-1.amazonaws.com/Production/get-upload-url",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: file.name }),
        }
      );

      if (!presignRes.ok) {
        const errorData = await presignRes.json();
        throw new Error(
          `Presigned URL failed: ${errorData.message || presignRes.statusText}`
        );
      }

      const presignData = await presignRes.json();
      const { uploadUrl, key } = JSON.parse(presignData.body || "{}");
      if (!uploadUrl || !key) throw new Error("Presigned URL or key missing");

      setStatus((prev) => prev + "✅ Got presigned URL\n");

      // 2️⃣ Upload to S3
      setStatus((prev) => prev + "⏳ Uploading file...\n");
      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type || "application/octet-stream" },
      });

      if (!uploadRes.ok) throw new Error(`Upload failed: ${uploadRes.statusText}`);
      setStatus((prev) => prev + "✅ Upload successful\n");

      // 3️⃣ Fetch insights
      setStatus((prev) => prev + "⏳ Fetching insights...\n");
      const insightsRes = await fetch(
        `https://0sfatsqq62.execute-api.ap-south-1.amazonaws.com/prod/insights?filename=${encodeURIComponent(
          key
        )}`
      );

      if (!insightsRes.ok) {
        const errorData = await insightsRes.json();
        throw new Error(`Insights failed: ${errorData.error || insightsRes.statusText}`);
      }

      const insightsData = await insightsRes.json();
      setStatus("✅ Analysis Complete!");
      displayInsights(insightsData);
    } catch (err) {
      setStatus((prev) => prev + `\n🔥 ERROR: ${err.message}`);
      console.error(err);
    }
  };

  return (
    <div style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif", background: "#f0f2f5", padding: "2rem", color: "#333" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "2rem", maxWidth: "800px", margin: "50px auto", background: "#fff", borderRadius: "16px", boxShadow: "0 8px 24px rgba(0,0,0,0.1)" }}>
        <h2 style={{ fontSize: "1.8rem", marginBottom: "1.5rem", color: "#1c1c1e", textAlign: "center" }}>📂 Upload Sales Report & Get Insights</h2>

        <label>
          <div style={{ border: "2px dashed #007aff", padding: "2rem", width: "100%", borderRadius: "12px", textAlign: "center", backgroundColor: "#f9f9f9", marginBottom: "1rem", height: "150px", display: "flex", flexDirection: "column", justifyContent: "center", cursor: "pointer", transition: "background-color 0.2s ease-in-out" }}>
            <p>Drag & drop your file here,<br />or click to browse</p>
            <input type="file" accept=".xlsx,.xls,.csv" style={{ display: "none" }} onChange={handleFileChange} />
            {file && <p style={{ marginTop: "0.8rem", fontSize: "0.95rem", color: "#007aff", fontWeight: 500 }}>{`Selected: ${file.name}`}</p>}
          </div>
        </label>

        <button onClick={uploadAndAnalyse} style={{ padding: "0.75rem 1.5rem", backgroundColor: "#007aff", color: "white", border: "none", borderRadius: "8px", fontSize: "1rem", fontWeight: 600, cursor: "pointer", transition: "background-color 0.2s ease-in-out" }}>🔍 Upload & Analyze</button>

        <div style={{ marginTop: "1rem", fontWeight: 500, color: "#555", whiteSpace: "pre-wrap", textAlign: "center", lineHeight: "1.5" }}>{status}</div>

        {insights && (
          <div style={{ marginTop: "2rem", padding: "1.5rem", background: "#f9f9f9", borderRadius: "12px", width: "100%", border: "1px solid #e5e5e5" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem" }}>
              <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", textAlign: "center" }}>
                <h3 style={{ marginTop: 0, fontSize: "1rem", color: "#6c757d", fontWeight: 500 }}>Total Sales</h3>
                <p style={{ fontSize: "2.2rem", marginBottom: 0, fontWeight: 600, color: "#1c1c1e" }}>{insights.formatter.format(insights.totalSales)}</p>
              </div>
              <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", textAlign: "center" }}>
                <h3 style={{ marginTop: 0, fontSize: "1rem", color: "#6c757d", fontWeight: 500 }}>Total Discount</h3>
                <p style={{ fontSize: "2.2rem", marginBottom: 0, fontWeight: 600, color: "#1c1c1e" }}>{insights.formatter.format(insights.totalDiscount)}</p>
              </div>
              <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", textAlign: "center" }}>
                <h3 style={{ marginTop: 0, fontSize: "1rem", color: "#6c757d", fontWeight: 500 }}>Avg. Discount</h3>
                <p style={{ fontSize: "2.2rem", marginBottom: 0, fontWeight: 600, color: "#1c1c1e" }}>{insights.formatter.format(insights.averageDiscount)}</p>
              </div>
              <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", textAlign: "center" }}>
                <h3 style={{ marginTop: 0, fontSize: "1rem", color: "#6c757d", fontWeight: 500 }}>Net Payout</h3>
                <p style={{ fontSize: "2.2rem", marginBottom: 0, fontWeight: 600, color: "#1c1c1e" }}>{insights.formatter.format(insights.totalNetGain)}</p>
              </div>
              <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", textAlign: "center" }}>
                <h3 style={{ marginTop: 0, fontSize: "1rem", color: "#6c757d", fontWeight: 500 }}>Platform Fees</h3>
                <p style={{ fontSize: "2.2rem", marginBottom: 0, fontWeight: 600, color: "#1c1c1e" }}>{insights.formatter.format(insights.totalAppCommission)}</p>
              </div>
              <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", textAlign: "center" }}>
                <h3 style={{ marginTop: 0, fontSize: "1rem", color: "#6c757d", fontWeight: 500 }}>Cost of Sales</h3>
                <p style={{ fontSize: "2.2rem", marginBottom: 0, fontWeight: 600, color: "#1c1c1e" }}>{insights.costOfSalesPercent.toFixed(2)}%</p>
              </div>
              <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", textAlign: "center" }}>
                <h3 style={{ marginTop: 0, fontSize: "1rem", color: "#6c757d", fontWeight: 500 }}>Avg. Profit/Order</h3>
                <p style={{ fontSize: "2.2rem", marginBottom: 0, fontWeight: 600, color: "#1c1c1e" }}>{insights.formatter.format(insights.averageNetProfitPerOrder)}</p>
              </div>

              {/* Orders & Breakdowns */}
              <div style={{ background: "#fff", padding: "1.5rem", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", textAlign: "center" }}>
                <h3 style={{ marginTop: 0, fontSize: "1rem", color: "#6c757d", fontWeight: 500 }}>Orders Processed</h3>
                <p style={{ fontSize: "2.2rem", marginBottom: 0, fontWeight: 600, color: "#1c1c1e" }}>{insights.processedOrdersCount}</p>
              </div>

              <div style={{ gridColumn: "1 / -1", background: "#fff", padding: "1.5rem", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", textAlign: "center" }}>
                <h3 style={{ marginTop: 0, fontSize: "1rem", color: "#6c757d", fontWeight: 500 }}>Order Status Breakdown</h3>
                {Object.entries(insights.orderStatusBreakdown).map(([status, count]) => (
                  <div key={status}>{status}: {count}</div>
                ))}
              </div>

              <div style={{ gridColumn: "1 / -1", background: "#fff", padding: "1.5rem", borderRadius: "12px", boxShadow: "0 4px 12px rgba(0,0,0,0.05)", textAlign: "center" }}>
                <h3 style={{ marginTop: 0, fontSize: "1rem", color: "#6c757d", fontWeight: 500 }}>Payment Mode Breakdown</h3>
                {Object.entries(insights.paymentModeBreakdown).map(([mode, count]) => (
                  <div key={mode}>{mode}: {count}</div>
                ))}
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
