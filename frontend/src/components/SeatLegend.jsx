import { t } from "../i18n";

function SeatLegend() {
  return (
    <div className="legend">
      <span><i className="seat-square legend-square"></i>{t("Available")}</span>
      <span><i className="seat-square seat-square-selected legend-square"></i>{t("Selected")}</span>
      <span><i className="seat-square seat-square-taken legend-square"></i>{t("Taken")}</span>
    </div>
  );
}

export default SeatLegend;
