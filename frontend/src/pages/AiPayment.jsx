import { useEffect, useState } from "react";
import { api, ksh } from "../api.js";
import MpesaPay from "../components/MpesaPay.jsx";

export default function AiPayment({ caseData, onPaid }) {
  const [fee, setFee] = useState(null);

  useEffect(() => {
    let active = true;
    api.config().then((c) => active && setFee(c.ai_fee));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="form">
      <div className="panel-head">
        <p className="eyebrow">Step 3 · No emergency signs found</p>
        <h1 className="panel-title">AI assessment service</h1>
      </div>

      <div className="price-card">
        <p className="price">{fee === null ? "..." : ksh(fee)}</p>
        <p className="price-sub">One fixed fee · charged once per assessment</p>
        <ul className="ticks">
          <li>AI-supported symptom assessment</li>
          <li>Preliminary assessment report</li>
          <li>Recommended next step</li>
          <li>Doctor referral where necessary — no second AI charge</li>
        </ul>
      </div>

      {fee !== null && (
        <MpesaPay
          amount={fee}
          defaultPhone={caseData.patient.phone}
          buttonLabel="Pay with M-Pesa"
          onPay={async (phone) => onPaid(await api.payAiFee(caseData.id, phone))}
        />
      )}
    </div>
  );
}
