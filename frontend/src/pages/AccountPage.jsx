import { useSearchParams } from "react-router-dom";
import MyTickets from "../components/MyTickets";
import MyCards from "../components/MyCards";
import ProfileForm from "../components/ProfileForm";
import { useAuth } from "../AuthContext";
import { t } from "../i18n";

const accountTabs = [
  { id: "tickets", name: "My tickets" },
  { id: "cards", name: "My cards" },
  { id: "profile", name: "Profile" }
];

function AccountPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromUrl = searchParams.get("tab");
  const activeTab = accountTabs.some((tab) => tab.id === tabFromUrl) ? tabFromUrl : "tickets";

  return (
    <section>
      <h2 className="page-title">{t("My account")}</h2>
      <p className="muted">{user.fullName}, {user.email}</p>
      <div className="tabs" role="tablist" aria-label={t("Account sections")}>
        {accountTabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={tab.id === activeTab}
            className={tab.id === activeTab ? "tab tab-active" : "tab"}
            onClick={() => setSearchParams({ tab: tab.id })}
          >
            {t(tab.name)}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {activeTab === "tickets" && <MyTickets />}
        {activeTab === "cards" && <MyCards />}
        {activeTab === "profile" && <ProfileForm />}
      </div>
    </section>
  );
}

export default AccountPage;
