import { formatPrice } from "../format";
import { t } from "../i18n";

function ZoneTooltip({ zone, position }) {
  if (!zone) {
    return null;
  }
  return (
    <div className="zone-tooltip" style={{ left: position.x, top: position.y }} role="status">
      <b>{t(zone.name)}</b>
      <span>{t("from {price}", { price: formatPrice(zone.minPrice) })}</span>
      <span>{zone.freeCount > 0 ? t("Seats available: {n}", { n: zone.freeCount }) : t("Sold out")}</span>
    </div>
  );
}

export default ZoneTooltip;
