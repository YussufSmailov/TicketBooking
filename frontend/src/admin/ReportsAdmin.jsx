import { useEffect, useState } from "react";
import { getSalesReport } from "./adminApi";
import { formatDate, formatDay, formatNumber, formatPrice } from "../format";
import { t, translateTitle } from "../i18n";

const typeNames = { cinema: "Movies", concert: "Concerts", sport: "KPL matches" };
const presets = [7, 30, 90];

function isoDate(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function daysAgo(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return isoDate(date);
}

function shortDay(dateText) {
  const { day, month } = formatDay(dateText);
  return `${day} ${month}`;
}

function csvCell(value) {
  const text = String(value ?? "");
  return /[",;\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function downloadCsv(report) {
  const rows = [
    [t("Sales report"), report.from, report.to],
    [],
    [t("Revenue"), report.summary.revenue],
    [t("Tickets sold"), report.summary.ticketsSold],
    [t("Average ticket price"), report.summary.averageTicketPrice],
    [t("Refunded tickets"), report.summary.refundedTickets],
    [t("Refunded amount"), report.summary.refundedAmount],
    [t("Declined payments"), report.summary.failedPayments],
    [],
    [t("Date"), t("Tickets sold"), t("Revenue")],
    ...report.byDay.map((day) => [day.date, day.ticketsSold, day.revenue]),
    [],
    [t("Category"), t("Tickets sold"), t("Revenue")],
    ...report.byCategory.map((row) => [t(typeNames[row.type]), row.ticketsSold, row.revenue]),
    [],
    [t("Event"), t("Category"), t("Tickets sold"), t("Revenue")],
    ...report.topEvents.map((row) => [translateTitle(row.title), t(typeNames[row.type]), row.ticketsSold, row.revenue])
  ];
  const text = "﻿" + rows.map((row) => row.map(csvCell).join(",")).join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  link.download = `sales-report-${report.from}-${report.to}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
}

// Revenue per day: one series, so no legend; hover (or keyboard focus) shows the exact values.
function DailyRevenueChart({ days }) {
  const [active, setActive] = useState(null);
  const max = Math.max(...days.map((day) => Number(day.revenue)), 0);
  const labelEvery = Math.max(1, Math.ceil(days.length / 6));
  const shown = active === null ? null : days[active];

  return (
    <div className="report-chart">
      <div className="report-chart-head">
        <span className="report-axis-label">{max > 0 ? formatPrice(max) : ""}</span>
        <span className="report-tooltip" aria-live="polite">
          {shown ? `${formatDate(shown.date)} · ${formatPrice(shown.revenue)} · ${t("{n} tickets", { n: formatNumber(shown.ticketsSold) })}` : ""}
        </span>
      </div>
      <div className="report-bars" onMouseLeave={() => setActive(null)}>
        {days.map((day, index) => {
          const height = max > 0 ? (Number(day.revenue) / max) * 100 : 0;
          return (
            <button
              type="button"
              key={day.date}
              className={active === index ? "report-bar report-bar-active" : "report-bar"}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              aria-label={`${formatDate(day.date)}: ${formatPrice(day.revenue)}, ${t("{n} tickets", { n: formatNumber(day.ticketsSold) })}`}
            >
              <span className="report-bar-fill" style={{ height: `${height}%` }} />
            </button>
          );
        })}
      </div>
      <div className="report-x-axis">
        {days.map((day, index) => (
          <span key={day.date} className={index === days.length - 1 ? "report-x-last" : undefined}>
            {index % labelEvery === 0 || index === days.length - 1 ? shortDay(day.date) : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

function ReportsAdmin() {
  const [from, setFrom] = useState(daysAgo(29));
  const [to, setTo] = useState(daysAgo(0));
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);

  async function load(start, end) {
    setLoading(true);
    setError("");
    try {
      setReport(await getSalesReport(start, end));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(from, to);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function choosePreset(days) {
    const start = daysAgo(days - 1);
    const end = daysAgo(0);
    setFrom(start);
    setTo(end);
    load(start, end);
  }

  function handleSubmit(event) {
    event.preventDefault();
    load(from, to);
  }

  const summary = report && report.summary;
  const categoryMax = report ? Math.max(...report.byCategory.map((row) => Number(row.revenue)), 0) : 0;

  return (
    <div className="admin-section reports">
      <h3>{t("Sales and revenue")}</h3>

      <form className="report-filters" onSubmit={handleSubmit}>
        <div className="report-presets" role="group" aria-label={t("Period")}>
          {presets.map((days) => (
            <button type="button" key={days} className="secondary-button" onClick={() => choosePreset(days)}>
              {t("{n} days", { n: days })}
            </button>
          ))}
        </div>
        <label>
          {t("From")}
          <input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} required />
        </label>
        <label>
          {t("To")}
          <input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} required />
        </label>
        <button className="primary-button" type="submit" disabled={loading}>
          {loading ? t("Loading...") : t("Show")}
        </button>
        {report && (
          <button type="button" className="secondary-button" onClick={() => downloadCsv(report)}>
            {t("Download CSV")}
          </button>
        )}
      </form>

      {error && <p className="error" role="alert">{error}</p>}

      {report && (
        <>
          <p className="report-period">{formatDate(report.from)} — {formatDate(report.to)}</p>

          <div className="report-tiles">
            <div className="report-tile">
              <span>{t("Revenue")}</span>
              <strong>{formatPrice(summary.revenue)}</strong>
            </div>
            <div className="report-tile">
              <span>{t("Tickets sold")}</span>
              <strong>{formatNumber(summary.ticketsSold)}</strong>
            </div>
            <div className="report-tile">
              <span>{t("Average ticket price")}</span>
              <strong>{formatPrice(summary.averageTicketPrice)}</strong>
            </div>
            <div className="report-tile">
              <span>{t("Refunds")}</span>
              <strong>{formatNumber(summary.refundedTickets)}</strong>
              <small>{formatPrice(summary.refundedAmount)}</small>
            </div>
            <div className="report-tile">
              <span>{t("Declined payments")}</span>
              <strong>{formatNumber(summary.failedPayments)}</strong>
            </div>
          </div>

          <section className="report-block">
            <div className="report-block-head">
              <h4>{t("Revenue by day")}</h4>
              <button type="button" className="secondary-button" onClick={() => setShowTable(!showTable)}>
                {showTable ? t("Show chart") : t("Show table")}
              </button>
            </div>
            {showTable ? (
              <div className="report-table-wrap">
                <table className="report-table">
                  <thead>
                    <tr><th>{t("Date")}</th><th>{t("Tickets sold")}</th><th>{t("Revenue")}</th></tr>
                  </thead>
                  <tbody>
                    {report.byDay.map((day) => (
                      <tr key={day.date}>
                        <td>{formatDate(day.date)}</td>
                        <td>{formatNumber(day.ticketsSold)}</td>
                        <td>{formatPrice(day.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <DailyRevenueChart days={report.byDay} />
            )}
          </section>

          <section className="report-block">
            <h4>{t("By category")}</h4>
            <ul className="report-categories">
              {report.byCategory.map((row) => (
                <li key={row.type}>
                  <span className="report-category-name">{t(typeNames[row.type])}</span>
                  <span className="report-category-track">
                    <span
                      className="report-category-fill"
                      style={{ width: `${categoryMax > 0 ? (Number(row.revenue) / categoryMax) * 100 : 0}%` }}
                    />
                  </span>
                  <span className="report-category-value">
                    {formatPrice(row.revenue)} · {t("{n} tickets", { n: formatNumber(row.ticketsSold) })}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="report-block">
            <h4>{t("Top events by revenue")}</h4>
            {report.topEvents.length === 0 ? (
              <p>{t("No sales in this period")}</p>
            ) : (
              <div className="report-table-wrap">
                <table className="report-table">
                  <thead>
                    <tr><th>#</th><th>{t("Event")}</th><th>{t("Category")}</th><th>{t("Tickets sold")}</th><th>{t("Revenue")}</th></tr>
                  </thead>
                  <tbody>
                    {report.topEvents.map((row, index) => (
                      <tr key={`${row.type}-${row.eventId}`}>
                        <td>{index + 1}</td>
                        <td>{translateTitle(row.title)}</td>
                        <td>{t(typeNames[row.type])}</td>
                        <td>{formatNumber(row.ticketsSold)}</td>
                        <td>{formatPrice(row.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default ReportsAdmin;
