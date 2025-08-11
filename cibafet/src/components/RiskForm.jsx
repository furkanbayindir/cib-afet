import React, { useMemo } from "react";
import { Home, Users, ShieldCheck, ArrowRightCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import { Tabs } from "./ui/tabs";
import { Button } from "./ui/button";

export default function RiskForm({ form, setForm, onCalculate }) {
  const [active, setActive] = React.useState("building");

  const tabs = useMemo(
    () => [
      { value: "building", label: "Bina Bilgisi", icon: <Home size={18} className="text-gray-500" /> },
      { value: "household", label: "Hane Bilgisi", icon: <Users size={18} className="text-gray-500" /> },
      { value: "prep", label: "Hazırlık Durumu", icon: <ShieldCheck size={18} className="text-gray-500" /> },
    ],
    []
  );

  const onChange = (section, key) => (e) => {
    const value = e.target.type === "number" ? Number(e.target.value) : e.target.value;
    setForm((prev) => ({ ...prev, [section]: { ...prev[section], [key]: value } }));
  };

  const stepIndex = tabs.findIndex(t => t.value === active) + 1;
  const progress = Math.min(100, Math.round((stepIndex / 3) * 100));
  const order = ["building", "household", "prep"];
  const currentIdx = order.indexOf(active);

  const goNext = () => {
    if (currentIdx < order.length - 1) setActive(order[currentIdx + 1]);
    else onCalculate();
  };

  const goPrev = () => {
    if (currentIdx > 0) setActive(order[currentIdx - 1]);
  };

  return (
    <div className="relative rounded-2xl bg-gradient-to-br from-[#FFE5E7] via-white to-white p-[1px] shadow-xl">
      <div className="rounded-2xl border border-borderLight bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <Tabs tabs={tabs} active={active} onChange={setActive} />
          <div className="hidden text-xs md:inline-flex md:items-center md:gap-2">
            <span className="rounded-full bg-brandRed/10 px-3 py-1 font-medium text-brandRed">
              Adım {stepIndex}/3
            </span>
          </div>
        </div>

        <div className="mb-4">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brandRed via-riskOrange to-riskYellow transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

      <div className="mt-5">
        {active === "building" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 flex items-center gap-2 text-sm font-medium text-gray-700">
                <Home size={20} className="text-gray-500" /> Adres
              </label>
              <input
                type="text"
                placeholder="İl / İlçe / Mahalle / Cadde"
                value={form.building.address}
                onChange={onChange("building", "address")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Bina Yaşı (yıl)</label>
              <input
                type="number"
                min={0}
                max={150}
                value={form.building.age}
                onChange={onChange("building", "age")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Kat Sayısı</label>
              <input
                type="number"
                min={1}
                max={50}
                value={form.building.floors}
                onChange={onChange("building", "floors")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Zemin Tipi</label>
              <select
                value={form.building.soil}
                onChange={onChange("building", "soil")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="">Seçiniz</option>
                <option value="rock">Sert zemin / Kaya</option>
                <option value="medium">Orta sert zemin</option>
                <option value="soft">Yumuşak zemin</option>
                <option value="fill">Dolgu</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Yapı Malzemesi</label>
              <select
                value={form.building.material || ""}
                onChange={onChange("building", "material")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="">Seçiniz</option>
                <option value="rc">Betonarme</option>
                <option value="masonry">Yığma</option>
                <option value="steel">Çelik</option>
                <option value="wood">Ahşap</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Deprem Yönetmeliği Yılı</label>
              <select
                value={form.building.codeYear || ""}
                onChange={onChange("building", "codeYear")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="">Seçiniz</option>
                <option value="pre2007">2007 öncesi</option>
                <option value="2007-2018">2007–2018</option>
                <option value="post2018">2018 sonrası</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Bina Kullanım Amacı</label>
              <select
                value={form.building.usage || ""}
                onChange={onChange("building", "usage")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="">Seçiniz</option>
                <option value="residential">Konut</option>
                <option value="commercial">İş yeri</option>
                <option value="mixed">Karma</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Bakım / Onarım Durumu</label>
              <select
                value={form.building.maintenance || ""}
                onChange={onChange("building", "maintenance")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="">Seçiniz</option>
                <option value="regular">Düzenli bakımlı</option>
                <option value="none">Uzun süredir bakım yapılmadı</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Hasar Geçmişi</label>
              <select
                value={form.building.damageHistory || "no"}
                onChange={onChange("building", "damageHistory")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="no">Hayır</option>
                <option value="yes">Evet</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">İnşaat Kalitesi</label>
              <select
                value={form.building.quality || ""}
                onChange={onChange("building", "quality")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="">Seçiniz</option>
                <option value="licensed">Ruhsatlı ve denetimli</option>
                <option value="unlicensed">Ruhsatsız</option>
                <option value="unknown">Emin değilim</option>
              </select>
            </div>
          </div>
        )}

        {active === "household" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Hane Kişi Sayısı</label>
              <input
                type="number"
                min={1}
                max={20}
                value={form.household.people}
                onChange={onChange("household", "people")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Yetişkin Sayısı (18–64)</label>
              <input
                type="number"
                min={0}
                max={20}
                value={form.household.adults || 0}
                onChange={onChange("household", "adults")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Yaşlı Sayısı (65+)</label>
              <input
                type="number"
                min={0}
                max={20}
                value={form.household.elderly || 0}
                onChange={onChange("household", "elderly")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Çocuk Sayısı (0–12)</label>
              <input
                type="number"
                min={0}
                max={20}
                value={form.household.children || 0}
                onChange={onChange("household", "children")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Özel Gereksinimli Birey Sayısı</label>
              <input
                type="number"
                min={0}
                max={20}
                value={form.household.specialNeedsCount || 0}
                onChange={onChange("household", "specialNeedsCount")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Evcil Hayvan</label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={form.household.pets || "no"}
                  onChange={onChange("household", "pets")}
                  className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
                >
                  <option value="no">Yok</option>
                  <option value="yes">Var</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={form.household.petsCount || 0}
                  onChange={onChange("household", "petsCount")}
                  className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Evde Düzenli İlaç Kullanan Var mı?</label>
              <select
                value={form.household.medsRegular || "no"}
                onChange={onChange("household", "medsRegular")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="no">Hayır</option>
                <option value="yes">Evet</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Acil Durumda Evden Çıkabilecek Kişi Sayısı</label>
              <input
                type="number"
                min={0}
                max={20}
                value={form.household.selfEvacCount || 0}
                onChange={onChange("household", "selfEvacCount")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Hane Gelir Durumu (opsiyonel)</label>
              <select
                value={form.household.income || ""}
                onChange={onChange("household", "income")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="">Seçiniz</option>
                <option value="low">Düşük</option>
                <option value="medium">Orta</option>
                <option value="high">Yüksek</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">İlk Yardım Eğitimi Alan Var mı?</label>
              <select
                value={form.household.firstAid || "no"}
                onChange={onChange("household", "firstAid")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="no">Hayır</option>
                <option value="yes">Evet</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Acil Durum İletişim Listesi Hazır mı?</label>
              <select
                value={form.household.contactList || "no"}
                onChange={onChange("household", "contactList")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="no">Hayır</option>
                <option value="yes">Evet</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Özel İhtiyaç Sahibi (bebek, yaşlı, engelli) Var mı?</label>
              <select
                value={form.household.specialNeeds}
                onChange={onChange("household", "specialNeeds")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="no">Hayır</option>
                <option value="yes">Evet</option>
              </select>
            </div>
          </div>
        )}

        {active === "prep" && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Acil Durum Çantası</label>
              <select
                value={form.prep.kit}
                onChange={onChange("prep", "kit")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="no">Yok</option>
                <option value="partial">Kısmi</option>
                <option value="yes">Tam</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Aile Toplanma Planı</label>
              <select
                value={form.prep.meetingPlan}
                onChange={onChange("prep", "meetingPlan")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="no">Yok</option>
                <option value="yes">Var</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">Bina Dayanıklılık Belgesi</label>
              <select
                value={form.prep.assessment}
                onChange={onChange("prep", "assessment")}
                className="w-full rounded-xl border border-borderLight bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brandRed"
              >
                <option value="unknown">Bilgi yok</option>
                <option value="low">Düşük</option>
                <option value="medium">Orta</option>
                <option value="high">Yüksek</option>
              </select>
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center justify-between">
          {currentIdx > 0 ? (
            <Button variant="outline" size="lg" onClick={goPrev}>
              <ArrowLeft className="mr-2" size={18} /> Geri
            </Button>
          ) : (
            <span />
          )}
          {currentIdx < order.length - 1 ? (
            <Button variant="primary" size="lg" onClick={goNext} className="shadow-[0_0_0_0_rgba(227,6,19,0.6)] hover:shadow-[0_0_24px_4px_rgba(227,6,19,0.25)]">
              <ArrowRightCircle className="mr-2" size={18} /> İleri
            </Button>
          ) : (
            <Button variant="primary" size="lg" onClick={onCalculate} className="shadow-[0_0_0_0_rgba(227,6,19,0.6)] hover:shadow-[0_0_24px_4px_rgba(227,6,19,0.25)]">
              <CheckCircle2 className="mr-2" size={18} /> Hesapla
            </Button>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}

