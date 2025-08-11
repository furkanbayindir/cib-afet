export function calculateRiskScores(form) {
  let score = 0;
  const missing = [];

  // Building age
  if (form.building?.age > 40) score += 25; else if (form.building?.age > 20) score += 15; else score += 5;

  // Floors
  if (form.building?.floors >= 8) score += 20; else if (form.building?.floors >= 5) score += 12; else score += 5;

  // Soil
  const soil = form.building?.soil;
  if (soil === "soft") score += 25; else if (soil === "fill") score += 30; else if (soil === "medium") score += 15; else score += 5;

  // Household
  if (form.household?.people > 6) score += 10; else if (form.household?.people >= 4) score += 6; else score += 3;
  if (form.household?.elderly > 0) score += 6;
  if (form.household?.children > 0) score += 4;
  if (form.household?.specialNeeds === "yes" || (form.household?.specialNeedsCount || 0) > 0) score += 10;
  if (form.household?.medsRegular === "yes") score += 6;
  if (form.household?.pets === "yes" && (form.household?.petsCount || 0) > 0) score += 3;
  if ((form.household?.selfEvacCount || 0) === 0) score += 6;
  if (form.household?.firstAid === "yes") score -= 3;
  if (form.household?.contactList === "yes") score -= 2;

  // Preparedness
  if (form.prep?.kit === "no") { score += 15; missing.push("Acil durum çantası eksik"); }
  if (form.prep?.meetingPlan === "no") { score += 10; missing.push("Aile toplanma planı eksik"); }
  if (form.prep?.assessment === "unknown" || form.prep?.assessment === "low") { score += 10; missing.push("Bina dayanıklılık bilgisi / belgesi yok veya düşük"); }

  score = Math.min(100, Math.round(score));

  const vulnerabilities = [];
  if (form.household?.elderly > 0) vulnerabilities.push("Yaşlı");
  if (form.household?.children > 0) vulnerabilities.push("Çocuk");
  if (form.household?.specialNeeds === "yes" || (form.household?.specialNeedsCount || 0) > 0) vulnerabilities.push("Özel gereksinim");
  if (form.household?.medsRegular === "yes") vulnerabilities.push("Düzenli ilaç kullanımı");
  if ((form.household?.selfEvacCount || 0) === 0) vulnerabilities.push("Tahliyede yardıma ihtiyaç");
  if (form.household?.pets === "yes" && (form.household?.petsCount || 0) > 0) vulnerabilities.push("Evcil hayvan");

  let regionalRisk = "Düşük";
  if (soil === "soft" || soil === "fill" || (form.building?.age || 0) > 40 || (form.building?.floors || 0) >= 8) regionalRisk = "Yüksek";
  else if (soil === "medium" || (form.building?.age || 0) > 20 || (form.building?.floors || 0) >= 5) regionalRisk = "Orta";

  return { score, missing, vulnerabilities: vulnerabilities.join(", "), regionalRisk };
}

export function levelFromScore(score) {
  if (score < 35) return "Düşük";
  if (score < 65) return "Orta";
  if (score < 85) return "Yüksek";
  return "Çok Yüksek";
}
