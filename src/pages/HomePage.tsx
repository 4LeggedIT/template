import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import PageHero from "@/components/patterns/PageHero";
import SEOHead from "@/components/patterns/SEOHead";
import { Link } from "react-router-dom";

const HomePage = () => {
  const { t } = useTranslation("home");

  return (
    <>
      <SEOHead title="Starter Site for Animal Rescues" canonicalPath="/" />
      <PageHero
        eyebrow={t("eyebrow")}
        title={t("title")}
        description={t("description")}
        actions={
          <Button asChild>
            <Link to="/standards">{t("cta")}</Link>
          </Button>
        }
      />
    </>
  );
};

export default HomePage;
