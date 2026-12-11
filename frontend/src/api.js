async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(formatError(data));
  }
  return data;
}

function formatError(data) {
  if (data.detail) return data.detail;
  const messages = Object.entries(data).map(([field, errors]) => {
    const text = Array.isArray(errors) ? errors.join(" ") : String(errors);
    return `${field.replace(/_/g, " ")}: ${text}`;
  });
  return messages.join(" ") || "Something went wrong. Please try again.";
}

export const api = {
  config: () => request("/config/"),
  createPatient: (body) => request("/patients/", { method: "POST", body }),
  records: (reference) => request(`/patients/${encodeURIComponent(reference)}/`),
  createCase: (body) => request("/cases/", { method: "POST", body }),
  getCase: (id) => request(`/cases/${id}/`),
  payAiFee: (id, phone) => request(`/cases/${id}/pay-ai/`, { method: "POST", body: { phone } }),
  doctors: () => request("/doctors/"),
  bookDoctor: (id, doctorId, phone) =>
    request(`/cases/${id}/book-doctor/`, { method: "POST", body: { doctor_id: doctorId, phone } }),
  dashboard: () => request("/dashboard/"),
  reviewPrescription: (id, doctorId, action) =>
    request(`/prescriptions/${id}/review/`, { method: "POST", body: { doctor_id: doctorId, action } }),
  completeConsultation: (id, notes) =>
    request(`/appointments/${id}/complete/`, { method: "POST", body: { notes } }),
};

export const ksh = (amount) => `KSh ${Number(amount).toLocaleString("en-KE")}`;
