import { useState } from "react";
import { ksh } from "../api.js";

/** Simulated M-Pesa STK push form. Phone numbers ending in 0000 fail (to demo retries). */
export default function MpesaPay({ amount, defaultPhone, buttonLabel, onPay }) {
  const [phone, setPhone] = useState(defaultPhone || "");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    await new Promise((r) => setTimeout(r, 1200));
    try {
      await onPay(phone);
    } catch (err) {
      setError(err.message);
      setStatus("idle");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mpesa">
      <label className="field">
        <span>M-Pesa phone number</span>
        <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
      </label>
      {status === "sending" && (
        <p className="alert alert-info" role="status">
          STK push sent to {phone}. Enter your M-Pesa PIN on your phone...
        </p>
      )}
      {error && <p className="alert alert-error" role="alert">{error}</p>}
      <button type="submit" className="btn btn-mpesa" disabled={status === "sending"}>
        {status === "sending" ? "Waiting for confirmation..." : `${buttonLabel} · ${ksh(amount)}`}
      </button>
      <p className="hint">Demo: payment is simulated. Use a number ending in 0000 to see a failed payment.</p>
    </form>
  );
}
