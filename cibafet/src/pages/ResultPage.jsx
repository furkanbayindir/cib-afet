import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { ShieldAlert, Users2 } from "lucide-react";
import ScoreDonut from "../components/ScoreDonut";
import AIAdvisor from "../components/AIAdvisor";

function getBadgeColor(score) {
  if (score < 35) return { label: "Düşük", color: "green" };
  if (score < 65) return { label: "Orta", color: "yellow" };
  if (score < 85) return { label: "Yüksek", color: "orange" };
  return { label: "Çok Yüksek", color: "red" };
}

export default function ResultPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { score = 0, level: levelText = 'Orta', missing = [], vulnerabilities = "", regionalRisk = "", context = {} } = state || {};
  const level = getBadgeColor(score);

  return (
    <div className="min-h-screen bg-white text-[#333]">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 rounded-2xl bg-gradient-to-r from-[#FFE5E7] via-[#FFF1F2] to-white p-6 shadow-[0_10px_30px_rgba(227,6,19,0.08)]">
          <h2 className="text-2xl font-bold text-brandRed">Değerlendirme Özeti</h2>
          <p className="text-sm text-gray-700">Girdiğiniz bilgilere göre hazırlık seviyenizin özeti aşağıdadır.</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-borderLight bg-white/95 p-6 shadow-lg backdrop-blur-sm hover:shadow-[0_12px_34px_rgba(0,0,0,0.08)] transition-shadow">
            <div className="flex items-center gap-4">
              <ScoreDonut score={score} color={level.color === 'red' ? '#E30613' : level.color === 'orange' ? '#FD7E14' : level.color === 'yellow' ? '#FFC107' : '#28A745'} />
              <div>
                <div className="text-xs uppercase text-gray-500">Risk Skoru</div>
                <div className="mt-1 text-3xl font-extrabold">%{score}</div>
                <div className="mt-3"><Badge color={level.color}>{level.label}</Badge></div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-borderLight bg-white/95 p-6 shadow-lg backdrop-blur-sm hover:shadow-[0_12px_34px_rgba(0,0,0,0.08)] transition-shadow lg:col-span-2">
            <div className="mb-2 text-sm font-semibold text-gray-800">Eksikler</div>
            {missing.length === 0 ? (
              <div className="text-sm text-gray-600">Belirgin eksik bulunmadı.</div>
            ) : (
              <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
                {missing.map((m, i) => <li key={i}>{m}</li>)}
              </ul>
            )}
          </div>

          <div className="rounded-2xl border border-borderLight bg-white/95 p-6 shadow-lg backdrop-blur-sm hover:shadow-[0_12px_34px_rgba(0,0,0,0.08)] transition-shadow">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-800"><Users2 size={18} className="text-gray-500"/> Hane Kırılganlıkları</div>
            <div className="text-sm text-gray-700">{vulnerabilities || "—"}</div>
          </div>
          <div className="rounded-2xl border border-borderLight bg-white/95 p-6 shadow-lg backdrop-blur-sm hover:shadow-[0_12px_34px_rgba(0,0,0,0.08)] transition-shadow">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-800"><ShieldAlert size={18} className="text-gray-500"/> Bölgesel Risk</div>
            <div className="text-sm text-gray-700">{regionalRisk || "—"}</div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-borderLight bg-aiGray p-6 shadow-[0_10px_30px_rgba(0,0,0,0.06)]">
          <div className="mb-3 text-sm font-semibold text-brandRed">Yapay Zekâ Önerileri</div>
          <AIAdvisor
            score={score}
            level={levelText}
            missingItems={missing}
            regionalRisk={regionalRisk}
            vulnerabilities={vulnerabilities}
            context={context}
          />
        </div>

        <div className="mt-8 flex items-center justify-between">
          <Button variant="outline" onClick={() => navigate(-1)}>Geri Dön</Button>
          <Button variant="primary" onClick={() => navigate("/")}>Yeni Değerlendirme</Button>
        </div>
      </div>
    </div>
  );
}

