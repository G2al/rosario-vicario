import { connection } from "next/server";
import About from "@/components/About";
import Certifications from "@/components/Certifications";
import Contact from "@/components/Contact";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Method from "@/components/Method";
import Motion from "@/components/Motion";
import Nav from "@/components/Nav";
import Pricing from "@/components/Pricing";
import Results from "@/components/Results";
import Reviews from "@/components/Reviews";
import WhatsAppFab from "@/components/WhatsAppFab";
import { getCertifications, getPlans, getResults, getReviews } from "@/lib/content";

export default async function Home() {
  // Contenuti dal database: la pagina si genera a ogni richiesta, così le modifiche
  // fatte dal pannello compaiono subito.
  await connection();
  const [results, reviews, plans, certifications] = await Promise.all([
    getResults(),
    getReviews(),
    getPlans(),
    getCertifications(),
  ]);

  const hidden = [
    results.length === 0 && "#risultati",
    reviews.length === 0 && "#recensioni",
    plans.length === 0 && "#pacchetti",
  ].filter(Boolean) as string[];

  return (
    <>
      <Nav hidden={hidden} />
      <main>
        <Hero />
        <About certificationCount={certifications.filter((c) => c.image).length} />
        <Method />
        {results.length > 0 && <Results results={results} />}
        {reviews.length > 0 && <Reviews reviews={reviews} />}
        {plans.length > 0 && <Pricing plans={plans} />}
        {certifications.length > 0 && <Certifications certifications={certifications} />}
        <Faq />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFab />
      <Motion />
    </>
  );
}
