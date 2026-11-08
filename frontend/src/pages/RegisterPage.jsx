import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../AuthContext";
import { register } from "../api";
import FieldError from "../components/FieldError";
import {
  EMAIL_HINT,
  EMAIL_PATTERN,
  NAME_HINT,
  NAME_PATTERN,
  PASSWORD_HINT,
  PASSWORD_PATTERN,
  PHONE_HINT,
  PHONE_PATTERN
} from "../validation";
import { t } from "../i18n";

function RegisterPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextParam = searchParams.get("next");
  const next = nextParam && nextParam.startsWith("/") ? nextParam : "/";
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [sending, setSending] = useState(false);

  function changeField(name, value) {
    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    setSending(true);
    try {
      const response = await register(form);
      const nextPart = next === "/" ? "" : `&next=${encodeURIComponent(next)}`;
      navigate(`/verify?email=${encodeURIComponent(response.email)}${nextPart}`, {
        state: { sent: true, resendAfterSeconds: response.resendAfterSeconds }
      });
    } catch (e) {
      setError(e.message);
      setFieldErrors(e.fieldErrors || {});
    } finally {
      setSending(false);
    }
  }

  if (user) {
    return <Navigate to={next} replace />;
  }

  return (
    <section className="auth-page">
      <h2>{t("Sign up")}</h2>
      <form className="booking-form" onSubmit={handleSubmit}>
        <label>
          {t("Full name")}
          <input
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => changeField("fullName", e.target.value)}
            pattern={NAME_PATTERN}
            title={t(NAME_HINT)}
            minLength={2}
            maxLength={100}
            required
          />
          <FieldError message={fieldErrors.fullName} />
        </label>
        <label>
          {t("Email")}
          <input
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => changeField("email", e.target.value)}
            pattern={EMAIL_PATTERN}
            title={t(EMAIL_HINT)}
            required
          />
          <FieldError message={fieldErrors.email} />
        </label>
        <label>
          {t("Phone")}
          <input
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => changeField("phone", e.target.value)}
            pattern={PHONE_PATTERN}
            title={t(PHONE_HINT)}
            placeholder="+77001234567"
            required
          />
          <FieldError message={fieldErrors.phone} />
        </label>
        <label>
          {t("Password")}
          <input
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={(e) => changeField("password", e.target.value)}
            pattern={PASSWORD_PATTERN}
            title={t(PASSWORD_HINT)}
            minLength={8}
            maxLength={72}
            required
          />
          <span className="muted small">{t(PASSWORD_HINT)}</span>
          <FieldError message={fieldErrors.password} />
        </label>
        {error && <p className="error">{error}</p>}
        <p className="muted small">{t("After signing up we will email you a 6-digit confirmation code.")}</p>
        <button className="primary-button" type="submit" disabled={sending}>
          {sending ? t("Sending code...") : t("Sign up")}
        </button>
        <p className="muted">
          {t("Already have an account?")} <Link className="link-button" to={next === "/" ? "/login" : `/login?next=${encodeURIComponent(next)}`}>{t("Log in")}</Link>
        </p>
      </form>
    </section>
  );
}

export default RegisterPage;
