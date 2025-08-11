import React, { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "./ui/button";

export default function AIAdvisor({ apiKey, setApiKey, score, level, missingItems, vulnerabilities, regionalRisk, context = {} }) {
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState("");
  const [error, setError] = useState("");

  const normalizeToMarkdown = (input) => {
    if (!input) return "";
    let out = String(input);
    // Convert explicit HTML line breaks to newlines
    out = out.replace(/<br\s*\/?>(\r?\n)?/gi, "\n");
    // Convert paragraph tags to double newline
    out = out.replace(/<\/?p[^>]*>/gi, "\n\n");
    // Basic bold/italic conversions if present
    out = out.replace(/<\/?strong>/gi, "**");
    out = out.replace(/<\/?b>/gi, "**");
    out = out.replace(/<\/?em>/gi, "_");
    out = out.replace(/<\/?i>/gi, "_");
    // Decode common entities
    out = out.replace(/&nbsp;/gi, " ");
    out = ensureGfmTables(out);
    out = fixOrReplaceBudgetTable(out);
    out = fixOrReplaceEquipmentTable(out);
    return out;
  };

  const ensureGfmTables = (markdown) => {
    const lines = String(markdown).split(/\r?\n/);
    const result = [];
    let inCodeFence = false;
    let inTableBlock = false;
    let headerFixedForBlock = false;
    let lastHeaderLine = "";
    let currentCols = 0;

    const isPipeRow = (l) => (l.match(/\|/g) || []).length >= 2;
    const isSeparator = (l) => /^\s*\|?\s*:?-{3,}(\s*\|\s*:?-{3,})*\s*\|?\s*$/.test(l);

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const trimmed = line.trim();

      if (trimmed.startsWith("```") || trimmed.startsWith("~~~")) {
        inCodeFence = !inCodeFence;
        // Yeni blok: tablo durumu sıfırla
        inTableBlock = false;
        headerFixedForBlock = false;
        result.push(line);
        continue;
      }

      if (inCodeFence) {
        result.push(line);
        continue;
      }

      // Tablo blok tespiti
      if (isPipeRow(line)) {
        if (!inTableBlock) {
          // Yeni tablo bloğu başladı
          inTableBlock = true;
          headerFixedForBlock = false;
          lastHeaderLine = line;
          result.push(line);
          // Bir sonraki satır ayırıcı değilse ekle
          const next = lines[i + 1] || "";
          if (!isSeparator(next)) {
            const startsWithBar = /^\s*\|/.test(line);
            const endsWithBar = /\|\s*$/.test(line);
            const cols = line
              .replace(/^\s*\|?\s*/, "")
              .replace(/\s*\|\s*$/, "")
              .split("|")
              .filter((c) => c.trim().length > 0).length || 2;
            const cells = Array.from({ length: cols }, () => ":---");
            const sep = `${startsWithBar ? "| " : ""}${cells.join(" | ")}${endsWithBar ? " |" : ""}`;
            result.push(sep);
            headerFixedForBlock = true;
            currentCols = cols;
          }
          continue;
        }
        // Mevcut tablo bloğu içindeyiz; veri satırlarını sütun sayısına uydur
        if (isSeparator(line)) {
          // Güncellenmiş ayırıcı içerebilir; sütun sayısını yeniden hesapla
          const sepCols = (line
            .replace(/^\s*\|?\s*/, "")
            .replace(/\s*\|\s*$/, "")
            .split("|") || []).length;
          currentCols = Math.max(currentCols, sepCols);
          result.push(line);
        } else {
          const startsWithBar = /^\s*\|/.test(line);
          const endsWithBar = /\|\s*$/.test(line);
          const rawCells = line
            .replace(/^\s*\|?\s*/, "")
            .replace(/\s*\|\s*$/, "")
            .split("|")
            .map((c) => c.trim());
          const cols = currentCols || Math.max(2, rawCells.length);
          while (rawCells.length < cols) rawCells.push("—");
          if (rawCells.length > cols) rawCells.length = cols; // truncate extra
          const normalized = `${startsWithBar ? "| " : ""}${rawCells.join(" | ")}${endsWithBar ? " |" : ""}`;
          result.push(normalized);
        }
        continue;
      }

      // Boru içermeyen satır: tablo bloğu biter
      inTableBlock = false;
      headerFixedForBlock = false;
      currentCols = 0;
      result.push(line);
    }

    return result.join("\n");
  };

  const fixOrReplaceBudgetTable = (markdown) => {
    const lines = String(markdown).split(/\r?\n/);
    const headingIdx = lines.findIndex((l) => /Bütçe ve Önceliklendirme Tablosu/i.test(l));
    if (headingIdx === -1) return markdown;
    // Find end of this section (next heading level or end)
    let endIdx = lines.length;
    for (let i = headingIdx + 1; i < lines.length; i += 1) {
      if (/^#{1,6}\s+/.test(lines[i])) { endIdx = i; break; }
    }
    const block = lines.slice(headingIdx + 1, endIdx);
    // Determine if there is a valid GFM table (header + separator + >=1 data row)
    const firstPipe = block.findIndex((l) => (l.match(/\|/g) || []).length >= 2);
    let valid = false;
    if (firstPipe !== -1) {
      const sep = block[firstPipe + 1] || "";
      const hasSep = /^\s*\|?\s*:?-{3,}(\s*\|\s*:?-{3,})*\s*\|?\s*$/.test(sep);
      const dataRow = (block[firstPipe + 2] || "").includes("|");
      valid = hasSep && dataRow;
    }
    if (valid) return markdown; // keep as is
    // Otherwise, replace section with a robust default table
    const fallback = [
      lines[headingIdx],
      "",
      "| Eylem | Maliyet | Etki | Öncelik |",
      "| :--- | :---: | :---: | :---: |",
      "| Acil durum çantası oluşturma | Düşük | Yüksek | 1 |",
      "| Dolapları sabitleme, kırılabilir eşyaları güvenleme | Düşük | Orta | 2 |",
      "| İlk yardım eğitimi ve iletişim listesi | Düşük | Orta | 3 |",
      "| Gaz/elektrik su vanaları için anahtar ve tatbikat | Düşük | Yüksek | 4 |",
      "| Duman alarmı ve yangın söndürücü | Orta | Yüksek | 5 |",
      "| Bina değerlendirme raporu ve güçlendirme planı | Orta–Yüksek | Çok Yüksek | 6 |",
      "",
    ];
    const newLines = [
      ...lines.slice(0, headingIdx),
      ...fallback,
      ...lines.slice(endIdx),
    ];
    return newLines.join("\n");
  };

  const fixOrReplaceEquipmentTable = (markdown) => {
    const lines = String(markdown).split(/\r?\n/);
    const headingIdx = lines.findIndex((l) => /Ekipman ve Çanta Kontrol Listesi/i.test(l));
    if (headingIdx === -1) return markdown;
    // find section end
    let endIdx = lines.length;
    for (let i = headingIdx + 1; i < lines.length; i += 1) {
      if (/^#{1,6}\s+/.test(lines[i])) { endIdx = i; break; }
    }
    const block = lines.slice(headingIdx + 1, endIdx);
    // locate first table header row
    const firstPipe = block.findIndex((l) => (l.match(/\|/g) || []).length >= 2);
    let rowCount = 0;
    if (firstPipe !== -1) {
      // count data rows after separator
      for (let i = firstPipe + 2; i < block.length; i += 1) {
        if ((block[i].match(/\|/g) || []).length >= 2) rowCount += 1; else break;
      }
    }
    const hasEnoughRows = rowCount >= 3;
    if (hasEnoughRows) return markdown;
    // replace with default table
    const fallback = [
      lines[headingIdx],
      "",
      "| Malzeme | Adet | Açıklama |",
      "| :--- | :---: | :--- |",
      "| Su (1 litre) | 3 | Kişi başı 1 litre |",
      "| Konserve yiyecek | 6 | Uzun ömürlü gıda ürünleri |",
      "| İlk yardım çantası | 1 | Temel ilk yardım malzemeleri |",
      "| El feneri ve piller | 1 | Yedek pillerle birlikte |",
      "| Çok amaçlı bıçak/alet | 1 | Acil durumlarda işlevsel |",
      "| Battaniye/ısınma örtüsü | 2 | Isı kaybını önlemek için |",
      "",
    ];
    const newLines = [
      ...lines.slice(0, headingIdx),
      ...fallback,
      ...lines.slice(endIdx),
    ];
    return newLines.join("\n");
  };

  const c = {
    address: '—', floorCount: '—', buildingAge: '—', groundType: '—', material: '—', codeYear: '—', usageType: '—', damageHistory: '—', maintenance: '—', quality: '—',
    householdSize: '—', adults: '—', seniors: '—', children: '—', specialNeeds: '—', pets: '—', medication: '—', selfEvacuate: '—', incomeLevel: '—', firstAidTrained: '—', contactList: '—',
    goBag: '—', familyPlan: '—', durabilityCertificate: '—',
    ...context,
  };

  const prompt = `Sen bir afet hazırlık danışmanısın.\nKullanıcı, afet öncesi hazırlık değerlendirmesi için bir form doldurdu. \nVerileri kullanarak ayrıntılı, kişiselleştirilmiş ve uygulanabilir bir rapor hazırla. \n\n[GENEL BİLGİLER]\n- Risk skoru: %${score} (${level})\n- Bölgesel risk: ${regionalRisk || '—'}\n\n[BİNA BİLGİSİ]\n- Adres: ${c.address}\n- Kat sayısı: ${c.floorCount}\n- Bina yaşı: ${c.buildingAge}\n- Zemin tipi: ${c.groundType}\n- Yapı malzemesi: ${c.material}\n- Deprem yönetmeliği yılı: ${c.codeYear}\n- Bina kullanım amacı: ${c.usageType}\n- Hasar geçmişi: ${c.damageHistory}\n- Bakım/onarım durumu: ${c.maintenance}\n- İnşaat kalitesi: ${c.quality}\n\n[HANE BİLGİLERİ]\n- Hane kişi sayısı: ${c.householdSize}\n- Yetişkin sayısı (18–64): ${c.adults}\n- Yaşlı sayısı (65+): ${c.seniors}\n- Çocuk sayısı (0–12): ${c.children}\n- Özel gereksinimli birey sayısı: ${c.specialNeeds}\n- Evcil hayvan: ${c.pets}\n- Evde düzenli ilaç kullanan var mı: ${c.medication}\n- Acil durumda evden çıkabilecek kişi sayısı: ${c.selfEvacuate}\n- Hane gelir durumu: ${c.incomeLevel}\n- İlk yardım eğitimi alan var mı: ${c.firstAidTrained}\n- Acil durum iletişim listesi hazır mı: ${c.contactList}\n\n[HAZIRLIK DURUMU]\n- Acil durum çantası: ${c.goBag}\n- Aile toplanma planı: ${c.familyPlan}\n- Bina dayanıklılık belgesi: ${c.durabilityCertificate}\n\n[TESPİT EDİLEN EKSİKLER]\n${(missingItems && missingItems.length) ? missingItems.map(m=>`- ${m}`).join('\n') : '—'}\n\nKurallar ve Biçim:\n1. Adres bilgisini kritik bir değişken olarak ele al; bölgesel tehlikeleri (deprem, zemin sıvılaşması, sel/taşkın, heyelan, endüstriyel riskler) adres bağlamında değerlendir. Adres eksikse netleştirilmesi gerektiğini nazikçe belirt.\n2. En az 900–1400 kelime uzunluğunda, kapsamlı bir metin üret.\n3. Aşağıdaki bölümleri başlıklarla ve numaralı listelerle sırayla yaz:\n   - Genel Durum Özeti (kısa ama içgörü dolu)\n   - Ana Riskler ve Nedenleri (3–7 madde, her birine kısa gerekçe)\n   - Adrese Göre Tehlike Profili (yerel bağlam varsayımlarını açıkla)\n   - Bina Güvenliği İçin Somut Adımlar (öncelik sırasına göre)\n   - Hane Kırılganlıkları ve Koruyucu Tedbirler (yaşlı/çocuk/özel gereksinim/pet)\n   - Acil Durum Hazırlık Planı (0–72 saat zaman çizelgesi)\n   - Tahliye ve Toplanma Planı (rol ve sorumluluklar, iletişim protokolü)\n   - Ekipman ve Çanta Kontrol Listesi (tablo olarak)\n   - Bütçe ve Önceliklendirme Tablosu (Düşük/Orta/Yüksek maliyet, Etki)\n   - Bakım, Test ve Tatbikat Takvimi (aylık/3 aylık/6 aylık)\n4. Her başlığa uygun bir emoji ekle.\n5. Sağlıkla ilgili ifadelerde tedavi önermeden güvenli yönlendirme yap; “Sağlık uzmanına danışın” ifadesini kullan.\n6. Öncelik sırası: hayati adımlar > hızlı kazanımlar > orta-uzun vadeli iyileştirmeler.\n7. Metnin sonunda 6 maddelik “Hemen Yapılacaklar” kontrol listesi ve motive edici kısa bir kapanış yaz.\n8. Çıktıyı temiz bir Markdown yapısı ile üret: başlıklar, alt başlıklar, listeler ve tablolar (GFM) kullan.\n`;

  const callChatGPT = async () => {
    setError("");
    setAdvice("");
    // Read from env or prop and normalize common mistakes
    let rawKey = apiKey || (process.env.REACT_APP_OPENAI_API_KEY || "");
    rawKey = rawKey.trim().replace(/^Bearer\s+/i, "");
    const skIndex = rawKey.indexOf("sk-");
    const effectiveKey = skIndex >= 0 ? rawKey.slice(skIndex) : rawKey;
    if (!effectiveKey) {
      setError("Yapılandırma hatası: API anahtarı bulunamadı (.env)");
      return;
    }
    try {
      setLoading(true);
      // Compatible with OpenAI Responses API (2025). Fallback to chat if needed.
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${effectiveKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "Tüm yanıtları Türkçe ver. Çıktıyı zengin Markdown ile üret (başlıklar, alt başlıklar, tablolar, numaralı listeler). HTML etiketi KULLANMA (<br>, <p>, <div> vb. yok). Tablo gerekiyorsa GitHub-Flavored Markdown (GFM) biçimini tam uygula: başlık satırı + ayırıcı satır (| --- | --- |) + en az 3 veri satırı. Sakin ve güven verici bir üslup kullan. İçerik kapsamlı ve uygulanabilir olmalı; somut adımlar ver. Adres bilgisini kritik olarak değerlendir; yerel riskleri buna göre tart. Adres belirsizse önce bunu belirt ve önerileri genel ilkelere göre ver. Tıbbi tedavi önermeden güvenli yönlendirmeler yap." },
            { role: "user", content: prompt },
          ],
          temperature: 0.5,
          max_tokens: 1400,
        }),
      });
      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || "API hata döndürdü");
      }
      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content || "";
      setAdvice(normalizeToMarkdown(content));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  // Auto fetch on mount
  useEffect(() => {
    callChatGPT();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-3 rounded-2xl border border-borderLight bg-aiGray p-4">
      {loading && !error && !advice && (
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-brandRed"></span>
          Yapay zekâ önerisi yükleniyor...
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {advice && (
        <div className="prose prose-sm max-w-none rounded-xl bg-white p-4 shadow-sm">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              table: (props) => (
                <table className="w-full table-auto border-collapse" {...props} />
              ),
              thead: (props) => <thead className="bg-gray-50" {...props} />,
              th: (props) => (
                <th className="border border-gray-200 px-3 py-2 text-left text-sm font-semibold" {...props} />
              ),
              td: (props) => (
                <td className="border border-gray-200 px-3 py-2 text-sm" {...props} />
              ),
            }}
          >
            {advice}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
}

