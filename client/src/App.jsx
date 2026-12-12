import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  CirclePlus,
  Filter,
  LogOut,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import { api } from "./lib/api";
import ApplicationForm from "./components/ApplicationForm";
import AuthForm from "./components/AuthForm";
import Dashboard from "./components/Dashboard";

const statuses = ["All statuses", "Applied", "Shortlisted", "Interview", "Selected", "Rejected"];

function statusStyle(status) {
  const styles = {
    Applied: "bg-sky-50 text-sky-700",
    Shortlisted: "bg-violet-50 text-violet-700",
    Interview: "bg-amber-50 text-amber-800",
    Selected: "bg-emerald-50 text-emerald-700",
    Rejected: "bg-rose-50 text-rose-700",
  };
  return styles[status] || styles.Applied;
}

function formatDate(value) {
  if (!value) return "Not scheduled";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}

export default function App() {
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [summary, setSummary] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [formApplication, setFormApplication] = useState(undefined);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    const [listResult, dashboardResult] = await Promise.all([
      api.listApplications({ search, status }),
      api.dashboard(),
    ]);
    setApplications(listResult.applications);
    setSummary(dashboardResult.summary);
  }, [search, status]);

  useEffect(() => {
    let active = true;
    api.currentUser()
      .then(async (result) => {
        if (!active) return;
        setUser(result.user);
        const [listResult, dashboardResult] = await Promise.all([
          api.listApplications(),
          api.dashboard(),
        ]);
        if (!active) return;
        setApplications(listResult.applications);
        setSummary(dashboardResult.summary);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    api.listApplications({ search, status })
      .then((result) => {
        if (active) setApplications(result.applications);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message);
      });
    return () => {
      active = false;
    };
  }, [search, status, user]);

  const greetingName = useMemo(() => user?.email?.split("@")[0] || "there", [user]);

  async function authenticate(credentials, register) {
    const result = register ? await api.register(credentials) : await api.login(credentials);
    setUser(result.user);
    setError("");
    const [listResult, dashboardResult] = await Promise.all([
      api.listApplications(),
      api.dashboard(),
    ]);
    setApplications(listResult.applications);
    setSummary(dashboardResult.summary);
  }

  async function saveApplication(values) {
    if (formApplication) {
      await api.updateApplication(formApplication.id, values);
    } else {
      await api.createApplication(values);
    }
    setFormApplication(undefined);
    await refresh();
  }

  async function deleteApplication(application) {
    if (!window.confirm(`Delete the application to ${application.role} at ${application.company}?`)) {
      return;
    }
    try {
      await api.deleteApplication(application.id);
      await refresh();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  async function logout() {
    try {
      await api.logout();
    } finally {
      setUser(null);
      setApplications([]);
      setSummary(null);
    }
  }

  if (busy) {
    return <main className="grid min-h-screen place-items-center text-slate-500">Loading JobTrackr…</main>;
  }

  if (!user) {
    return (
      <main className="grid min-h-screen bg-slate-100 lg:grid-cols-2">
        <section className="hidden flex-col justify-between bg-slate-950 p-12 text-white lg:flex">
          <div className="flex items-center gap-3 text-lg font-semibold">
            <span className="rounded-xl bg-cyan-400 p-2 text-slate-950"><BriefcaseBusiness size={22} /></span>
            JobTrackr
          </div>
          <div className="max-w-lg pb-12">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-cyan-300">A clearer path to your next role</p>
            <h2 className="text-5xl font-semibold leading-tight">Your job search, organized.</h2>
            <p className="mt-5 text-lg leading-8 text-slate-300">Keep every application, interview, and follow-up in one calm workspace.</p>
          </div>
          <p className="text-sm text-slate-400">One focused step at a time.</p>
        </section>
        <section className="grid place-items-center px-6 py-12">
          <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl shadow-slate-200/70 sm:p-10">
            <AuthForm onSubmit={authenticate} />
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <a href="#" className="flex items-center gap-3 text-lg font-semibold">
            <span className="rounded-xl bg-slate-950 p-2 text-cyan-300"><BriefcaseBusiness size={21} /></span>
            JobTrackr
          </a>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-600 sm:inline">{user.email}</span>
            <button type="button" className="button-secondary" onClick={logout}>
              <LogOut size={16} aria-hidden="true" /> <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-medium text-cyan-800">Your workspace</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">Good day, {greetingName}</h1>
            <p className="mt-2 text-slate-500">A clear view of your next career move.</p>
          </div>
          <button type="button" className="button-primary" onClick={() => setFormApplication(null)}>
            <CirclePlus size={18} aria-hidden="true" /> Add application
          </button>
        </section>

        {error && <p role="alert" className="mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700">{error}</p>}
        <Dashboard summary={summary} />

        <section className="mt-10">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Applications</h2>
              <p className="mt-1 text-sm text-slate-500">{applications.length} shown</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="relative block">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search applications"
                  placeholder="Search company or role"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="field pl-10 sm:w-64"
                />
              </label>
              <label className="relative block">
                <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <select
                  aria-label="Filter by status"
                  value={status || "All statuses"}
                  onChange={(event) => setStatus(event.target.value === "All statuses" ? "" : event.target.value)}
                  className="field appearance-none pl-9 pr-9 sm:w-48"
                >
                  {statuses.map((item) => <option key={item}>{item}</option>)}
                </select>
                <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              </label>
            </div>
          </div>

          {applications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <Building2 className="mx-auto text-slate-400" size={30} aria-hidden="true" />
              <h3 className="mt-4 font-semibold">No applications found</h3>
              <p className="mt-1 text-sm text-slate-500">Add your first role or adjust your search.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <ul className="divide-y divide-slate-100">
                {applications.map((application) => (
                  <li key={application.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-start gap-4">
                      <span className="rounded-xl bg-slate-100 p-3 text-slate-600"><Building2 size={20} aria-hidden="true" /></span>
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold">{application.role}</h3>
                        <p className="mt-0.5 truncate text-sm text-slate-500">{application.company}</p>
                        <p className="mt-2 text-xs text-slate-500">
                          Interview: {formatDate(application.interviewDate)}
                        </p>
                        {application.notes && <p className="mt-1 line-clamp-2 text-sm text-slate-500">{application.notes}</p>}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(application.status)}`}>
                        {application.status}
                      </span>
                      <button
                        type="button"
                        aria-label={`Edit ${application.company} ${application.role}`}
                        className="icon-button"
                        onClick={() => setFormApplication(application)}
                      ><Pencil size={16} /></button>
                      <button
                        type="button"
                        aria-label={`Delete ${application.company} ${application.role}`}
                        className="icon-button text-rose-600 hover:bg-rose-50"
                        onClick={() => deleteApplication(application)}
                      ><Trash2 size={16} /></button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {formApplication !== undefined && (
        <div className="fixed inset-0 z-10 grid place-items-center overflow-y-auto bg-slate-950/50 p-4" role="presentation">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-form-title"
            className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <h2 id="application-form-title" className="mb-6 text-xl font-semibold">
              {formApplication ? "Edit application" : "Add application"}
            </h2>
            <ApplicationForm
              application={formApplication || undefined}
              onSubmit={saveApplication}
              onCancel={() => setFormApplication(undefined)}
            />
          </section>
        </div>
      )}
    </main>
  );
}
