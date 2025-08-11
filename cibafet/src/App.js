import React from "react";
import "./App.css";
import { motion } from "framer-motion";
import { Brain } from "lucide-react";
import logo from "./logo.png";
import RiskForm from "./components/RiskForm";
import { Routes, Route } from "react-router-dom";
import ResultPage from "./pages/ResultPage";
import { useNavigate } from "react-router-dom";
import { calculateRiskScores, levelFromScore } from "./utils/scoring";

function calculateRisk(form) {
  // Simple mock scoring rules
  let score = 0;
  const missing = [];

  // Building age
  if (form.building.age > 40) score += 25; else if (form.building.age > 20) score += 15; else score += 5;

  // Floors
  if (form.building.floors >= 8) score += 20; else if (form.building.floors >= 5) score += 12; else score += 5;

  // Soil
  if (form.building.soil === "soft") score += 25; else if (form.building.soil === "fill") score += 30; else if (form.building.soil === "medium") score += 15; else score += 5;

  // Household
  if (form.household.people > 6) score += 10; else if (form.household.people >= 4) score += 6; else score += 3;
  if (form.household.elderly > 0) score += 6;
  if (form.household.children > 0) score += 4;
  if (form.household.specialNeeds === "yes" || (form.household.specialNeedsCount || 0) > 0) score += 10;
  if (form.household.medsRegular === "yes") score += 6;
  if (form.household.pets === "yes" && (form.household.petsCount || 0) > 0) score += 3;
  if ((form.household.selfEvacCount || 0) === 0) score += 6;
  if (form.household.firstAid === "yes") score -= 3; // small mitigation
  if (form.household.contactList === "yes") score -= 2; // small mitigation

  // Preparedness
  if (form.prep.kit === "no") { score += 15; missing.push("Acil durum çantası eksik"); }
  if (form.prep.meetingPlan === "no") { score += 10; missing.push("Aile toplanma planı eksik"); }
  if (form.prep.assessment === "unknown" || form.prep.assessment === "low") { score += 10; missing.push("Bina dayanıklılık bilgisi / belgesi yok veya düşük"); }

  score = Math.min(100, Math.round(score));
  return { score, missing };
}

function getLevel(score) {
  if (score < 35) return "Düşük";
  if (score < 65) return "Orta";
  if (score < 85) return "Yüksek";
  return "Çok Yüksek";
}

export default function App() {
  const navigate = useNavigate();
  const [apiKey, setApiKey] = React.useState(process.env.REACT_APP_OPENAI_API_KEY || "");
  const [form, setForm] = React.useState({
    building: { address: "", age: 10, floors: 3, soil: "" },
    household: {
      people: 3,
      adults: 0,
      elderly: 0,
      children: 0,
      specialNeedsCount: 0,
      pets: "no",
      petsCount: 0,
      medsRegular: "no",
      selfEvacCount: 0,
      income: "",
      firstAid: "no",
      contactList: "no",
      specialNeeds: "no",
    },
    prep: { kit: "no", meetingPlan: "no", assessment: "unknown" },
  });
  const [result, setResult] = React.useState({ score: 0, missing: [] });
  const [showResult, setShowResult] = React.useState(false);

  const onCalculate = () => {
    const { score, missing, vulnerabilities, regionalRisk } = calculateRiskScores(form);
    setResult({ score, missing });
    setShowResult(true);
    const levelText = levelFromScore(score);
    const context = {
      address: form.building?.address,
      floorCount: form.building?.floors,
      buildingAge: form.building?.age,
      groundType: form.building?.soil,
      material: form.building?.material,
      codeYear: form.building?.codeYear,
      usageType: form.building?.usage,
      damageHistory: form.building?.damageHistory,
      maintenance: form.building?.maintenance,
      quality: form.building?.quality,
      householdSize: form.household?.people,
      adults: form.household?.adults,
      seniors: form.household?.elderly,
      children: form.household?.children,
      specialNeeds: form.household?.specialNeedsCount,
      pets: form.household?.pets === 'yes' ? `${form.household?.petsCount || 1} adet` : 'Yok',
      medication: form.household?.medsRegular,
      selfEvacuate: form.household?.selfEvacCount,
      incomeLevel: form.household?.income,
      firstAidTrained: form.household?.firstAid,
      contactList: form.household?.contactList,
      goBag: form.prep?.kit,
      familyPlan: form.prep?.meetingPlan,
      durabilityCertificate: form.prep?.assessment,
    };
    // Navigate to results page with full state
    navigate('/sonuc', { state: { score, level: levelText, missing, vulnerabilities, regionalRisk, context } });
  };

  const level = levelFromScore(result.score);

  // Derive household vulnerabilities for AI prompt
  const vulnerabilitiesArr = [];
  if (form.household?.elderly > 0) vulnerabilitiesArr.push("Yaşlı");
  if (form.household?.children > 0) vulnerabilitiesArr.push("Çocuk");
  if (form.household?.specialNeeds === "yes" || (form.household?.specialNeedsCount || 0) > 0) vulnerabilitiesArr.push("Özel gereksinim");
  if (form.household?.medsRegular === "yes") vulnerabilitiesArr.push("Düzenli ilaç kullanımı");
  if ((form.household?.selfEvacCount || 0) === 0) vulnerabilitiesArr.push("Tahliyede yardıma ihtiyaç");
  if (form.household?.pets === "yes" && (form.household?.petsCount || 0) > 0) vulnerabilitiesArr.push("Evcil hayvan");
  const vulnerabilities = vulnerabilitiesArr.join(", ") || "Belirgin kırılganlık bildirilmedi";

  // Approx regional risk summary from simple heuristics
  let regionalRisk = "Düşük";
  const soil = form.building?.soil;
  const age = form.building?.age || 0;
  const floors = form.building?.floors || 0;
  if (soil === "soft" || soil === "fill" || age > 40 || floors >= 8) regionalRisk = "Yüksek";
  else if (soil === "medium" || age > 20 || floors >= 5) regionalRisk = "Orta";

  return (
    <div className="min-h-screen text-[#333333]">
      {/* Red Header */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="sticky top-0 z-40 w-full bg-brandRed text-white shadow-[0_6px_12px_rgba(0,0,0,0.12)]"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/') }>
            <img src={logo} alt="logo" className="h-8 w-8 rounded-full object-contain ring-1 ring-white/30" />
            <span className="text-base font-semibold md:text-lg">CİB AFET SKOR</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-3 py-1 text-xs font-medium text-white">
            <Brain size={16} /> Yapay Zekâ Destekli Değerlendirme
          </div>
        </div>
      </motion.header>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <Routes>
          <Route
            path="/"
            element={
              <>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
                  <div className="lg:col-span-5">
                    <RiskForm form={form} setForm={setForm} onCalculate={onCalculate} />
                  </div>
                </div>
                <footer className="mt-10 text-center text-xs text-gray-500">Bu değerlendirme bilgilendirme amaçlıdır.</footer>
              </>
            }
          />
          <Route path="/sonuc" element={<ResultPage />} />
        </Routes>
      </div>
    </div>
  );
}

