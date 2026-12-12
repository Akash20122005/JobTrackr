
import { useState } from "react";

const initialForm = {
  company: "",
  role: "",
  status: "Applied",
  interviewDate: "",
  notes: "",
};

const statuses = ["Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

export default function ApplicationForm({ application, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({
    ...initialForm,
    ...application,
    interviewDate: application?.interviewDate
      ? new Date(application.interviewDate).toISOString().slice(0, 10)
      : "",
  }));

  const [error, setError] = useState("");

  function update(event) {
    setValues((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  async function submit(event) {
    event.preventDefault();

    if (!values.company.trim() || !values.role.trim()) {
      setError("Company and role are required.");
      return;
    }

    setError("");

    try {
      // Send only fields accepted by the backend.
      // The application ID is already included in the update URL.
      await onSubmit({
        company: values.company.trim(),
        role: values.role.trim(),
        status: values.status,
        interviewDate: values.interviewDate || null,
        notes: values.notes,
      });
    } catch (submitError) {
      setError(submitError.message);
    }
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      <label className="block text-sm font-medium">
        Company
        <input
          maxLength={120}
          name="company"
          value={values.company}
          onChange={update}
          className="field mt-1"
        />
      </label>

      <label className="block text-sm font-medium">
        Role
        <input
          maxLength={120}
          name="role"
          value={values.role}
          onChange={update}
          className="field mt-1"
        />
      </label>

      <label className="block text-sm font-medium">
        Status
        <select
          name="status"
          value={values.status}
          onChange={update}
          className="field mt-1"
        >
          {statuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </label>

      <label className="block text-sm font-medium">
        Interview date
        <input
          type="date"
          name="interviewDate"
          value={values.interviewDate}
          onChange={update}
          className="field mt-1"
        />
      </label>

      <label className="block text-sm font-medium">
        Notes
        <textarea
          maxLength={5000}
          name="notes"
          rows={3}
          value={values.notes}
          onChange={update}
          className="field mt-1"
        />
      </label>

      {error && (
        <p role="alert" className="text-sm text-rose-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <button
          type="button"
          className="button-secondary"
          onClick={onCancel}
        >
          Cancel
        </button>

        <button type="submit" className="button-primary">
          {application ? "Save changes" : "Add application"}
        </button>
      </div>
    </form>
  );
}
