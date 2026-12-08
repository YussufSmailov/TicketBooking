import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { formatDate, formatTime } from "../format";
import { t } from "../i18n";

export function formatUsedAt(usedAt) {
  if (!usedAt) {
    return "";
  }
  return `${formatDate(usedAt.slice(0, 10))}, ${formatTime(usedAt.slice(11, 16))}`;
}

// QR code of a paid ticket. It holds only the random ticket code; the admin scans it at the entrance.
function TicketQr({ code, usedAt }) {
  const [image, setImage] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(code, { width: 168, margin: 1, errorCorrectionLevel: "M" })
      .then((url) => {
        if (active) {
          setImage(url);
          setFailed(false);
        }
      })
      .catch(() => {
        if (active) {
          setFailed(true);
        }
      });
    return () => {
      active = false;
    };
  }, [code]);

  return (
    <figure className={usedAt ? "ticket-qr ticket-qr-used" : "ticket-qr"}>
      {image && <img src={image} width="168" height="168" alt={t("Ticket QR code")} />}
      {failed && <span className="ticket-qr-error">{t("Could not draw the QR code")}</span>}
      <figcaption>
        {usedAt
          ? t("Used: {time}", { time: formatUsedAt(usedAt) })
          : t("Show this QR code at the entrance")}
        <code className="ticket-qr-code">{code}</code>
      </figcaption>
    </figure>
  );
}

export default TicketQr;
