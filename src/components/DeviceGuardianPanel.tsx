import { useEffect, useState } from "react";

interface ChecklistItem {
  id: string;
  group: string;
  title: string;
  detail: string;
}

const GUARDIAN_ITEMS: ChecklistItem[] = [
  {
    id: "pw",
    group: "الحسابات",
    title: "كلمة مرور قوية وفريدة لكل حساب",
    detail: "استخدم مدير كلمات مرور وتجنب تكرار نفس الكلمة بين الحسابات.",
  },
  {
    id: "2fa",
    group: "الحسابات",
    title: "تفعيل التحقق بخطوتين (2FA)",
    detail: "فعّله على الأقل على البريد والحسابات البنكية وحسابات التطوير.",
  },
  {
    id: "update",
    group: "الجهاز",
    title: "تحديث النظام والتطبيقات بانتظام",
    detail: "التحديثات تغلق ثغرات أمنية معروفة يستغلها المهاجمون.",
  },
  {
    id: "av",
    group: "الجهاز",
    title: "تثبيت برنامج حماية موثوق",
    detail: "برنامج مكافحة برمجيات خبيثة محدّث يكشف التهديدات مبكراً.",
  },
  {
    id: "fw",
    group: "الجهاز",
    title: "تفعيل جدار الحماية (Firewall)",
    detail: "يمنع الاتصالات غير المصرح بها من وإلى جهازك.",
  },
  {
    id: "lock",
    group: "الجهاز",
    title: "قفل الشاشة التلقائي",
    detail: "يحمي جهازك إذا وصل إليه شخص آخر ولو لدقائق.",
  },
  {
    id: "backup",
    group: "البيانات",
    title: "نسخة احتياطية دورية لبياناتك",
    detail: "تحميك من فقدان البيانات عند هجمات الفدية أو الأعطال.",
  },
  {
    id: "net",
    group: "الشبكة",
    title: "تجنب الشبكات العامة أو استخدام VPN",
    detail: "الشبكات العامة غير المشفرة تسهّل اعتراض بياناتك.",
  },
  {
    id: "phish",
    group: "الوعي",
    title: "الحذر من الروابط والمرفقات المشبوهة",
    detail: "افحص أي ملف أو رابط غير متوقع عبر Cyber Sentinel قبل فتحه.",
  },
  {
    id: "perm",
    group: "الخصوصية",
    title: "مراجعة أذونات التطبيقات دورياً",
    detail: "ألغِ أذونات الكاميرا والموقع والميكروفون عن أي تطبيق لا يحتاجها.",
  },
];

const EMERGENCY_STEPS = [
  "افصل الجهاز عن الإنترنت فوراً لوقف أي تسرب أو تحكم عن بُعد.",
  "غيّر كلمات المرور المهمة من جهاز آخر غير المصاب (البريد، البنك، الحسابات الحساسة).",
  "فعّل التحقق بخطوتين على كل حساب لم تفعّله بعد.",
  "شغّل فحصاً كاملاً ببرنامج حماية موثوق واحذف أي برنامج مجهول.",
  "راجع سجل الدخول الأخير لحساباتك وأبلغ عن أي نشاط غريب.",
  "تواصل مع البنك فوراً إذا كانت بياناتك المالية متأثرة.",
  "حدّث النظام والتطبيقات لسد أي ثغرة استُغلت.",
  "إذا استمرت المشكلة، فكر في إعادة ضبط المصنع كخطوة أخيرة.",
];

const STORAGE_KEY = "deviceGuardianChecklist";

interface DeviceGuardianPanelProps {
  onEscalateToAgent: (prompt: string) => void;
}

export function DeviceGuardianPanel({
  onEscalateToAgent,
}: DeviceGuardianPanelProps) {
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (!saved) return {};
      return JSON.parse(saved) as Record<string, boolean>;
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      // Ignore storage errors
    }
  }, [checkedMap]);

  const checkedCount = GUARDIAN_ITEMS.filter((i) => checkedMap[i.id]).length;
  const pct = Math.round((checkedCount / GUARDIAN_ITEMS.length) * 100);

  let gaugeColor = "#ff5a7a";
  let statusText = "جهازك معرّض لخطر مرتفع";
  let statusSub = "ابدأ بتفعيل البنود غير المفعّلة لرفع الحماية.";
  if (pct >= 40 && pct < 70) {
    gaugeColor = "#ffb648";
    statusText = "حمايتك متوسطة";
    statusSub = "أكمل البنود المتبقية لتقليل سطح الهجوم.";
  } else if (pct >= 70) {
    gaugeColor = "#19d6c0";
    statusText = "مستوى حماية جيد";
    statusSub = "حافظ على هذه العادات واستمر في فحص الملفات الجديدة.";
  }

  const toggleItem = (id: string) => {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const groups = Array.from(new Set(GUARDIAN_ITEMS.map((item) => item.group)));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Gauge Hero */}
        <section className="lg:col-span-5 rounded-2xl border border-[#272f52] bg-[#11162a] p-6 text-center space-y-4">
          <h1 className="text-xl font-bold text-[#eef0f9]">
            حارس الجهاز — التقييم الذاتي
          </h1>
          <p className="text-xs leading-relaxed text-[#8690b8]">
            أداة تقييم لعادات الحماية الرقمية وتأمين الحسابات، وتتكامل مع فحص
            الملفات في Cyber Sentinel.
          </p>

          <div
            className="relative mx-auto grid h-40 w-40 place-items-center rounded-full"
            style={{
              background: `conic-gradient(${gaugeColor} ${pct}%, #171d38 0)`,
            }}
          >
            <div className="absolute inset-3 rounded-full bg-[#11162a]" />
            <div className="relative z-10 font-mono text-3xl font-bold text-[#eef0f9] tabular-nums">
              {pct}
              <span className="text-base text-[#8690b8]">%</span>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-base font-bold text-[#eef0f9]">{statusText}</p>
            <p className="text-xs text-[#8690b8]">{statusSub}</p>
          </div>

          <button
            type="button"
            onClick={() =>
              onEscalateToAgent(
                `تقييم أمان جهازي الحالي هو ${pct}%. أرشدني لأهم الخطوات العملية لرفع حمايتي ومنع أي تسريب أو اختراق.`
              )
            }
            className="w-full min-h-[44px] rounded-xl bg-[#19d6c0] px-4 py-2.5 text-sm font-bold text-[#0a0e1a] transition-colors hover:bg-[#14b8a6]"
          >
            استشارة الوكيل لرفع الحماية
          </button>
        </section>

        {/* Checklist */}
        <section className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-bold text-[#eef0f9]">
            قائمة الفحص الأمني — فعّل ما ينطبق عليك
          </h2>

          <div className="space-y-5">
            {groups.map((groupName) => (
              <div key={groupName} className="space-y-2">
                <p className="text-xs font-bold text-[#19d6c0]">{groupName}</p>
                <div className="space-y-2">
                  {GUARDIAN_ITEMS.filter((i) => i.group === groupName).map(
                    (item) => {
                      const active = Boolean(checkedMap[item.id]);
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-4 rounded-2xl border border-[#272f52] bg-[#11162a] p-4"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="text-sm font-medium text-[#eef0f9]">
                              {item.title}
                            </p>
                            {!active && (
                              <p className="text-xs leading-relaxed text-[#8690b8]">
                                {item.detail}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={active}
                            aria-label={item.title}
                            onClick={() => toggleItem(item.id)}
                            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors ${
                              active ? "bg-[#19d6c0]/25" : "bg-[#171d38]"
                            }`}
                          >
                            <span
                              className={`inline-block h-5 w-5 rounded-full transition-transform ${
                                active
                                  ? "-translate-x-5 bg-[#19d6c0]"
                                  : "translate-x-0 bg-[#8690b8]"
                              }`}
                            />
                          </button>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Emergency Playbook */}
      <section className="rounded-2xl border border-[#272f52] bg-[#11162a] p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-bold text-[#eef0f9]">
            إذا اشتبهت أن جهازك اخترق — خطوات الطوارئ
          </h2>
          <button
            type="button"
            onClick={() =>
              onEscalateToAgent(
                "أشتبه في وجود نشاط اختراق أو تسريب بيانات على جهازي الآن. أعطني خطة استجابة طارئة فورية خطوة بخطوة."
              )
            }
            className="min-h-[40px] whitespace-nowrap rounded-xl border border-[#ff5a7a]/40 bg-[#ff5a7a]/10 px-4 py-2 text-xs font-bold text-[#ff5a7a] hover:bg-[#ff5a7a]/20"
          >
            فتح خطة طوارئ مع الوكيل
          </button>
        </div>

        <ol className="grid grid-cols-1 gap-3 md:grid-cols-2 list-decimal pr-5 text-sm leading-relaxed text-[#eef0f9]">
          {EMERGENCY_STEPS.map((step) => (
            <li key={step} className="marker:font-bold marker:text-[#19d6c0]">
              {step}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
