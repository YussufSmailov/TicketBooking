import { t } from "../i18n";

function FieldError({ message }) {
  if (!message) {
    return null;
  }
  return <span className="field-error">{t(message)}</span>;
}

export default FieldError;
