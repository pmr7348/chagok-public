import { useState } from "react";
import { SegmentedControl } from "@seed-design/react";
import { useFetch } from "../../lib/api.ts";
import { has, t } from "../../lib/content.ts";
import { goBack, useLocation } from "../../lib/router.tsx";
import { ErrorState, SubHeader, PlainShell, SkeletonRows } from "../../lib/shell.tsx";

type Doc = "terms" | "privacy";
// content.json 에 있는 clause-N 을 끝까지 순서대로 그린다
function clauseKeys(body: string): string[] {
  const keys: string[] = [];
  for (let n = 1; has(`${body}.clause-${n}.title`); n++) keys.push(`clause-${n}`);
  return keys;
}

export default function TermsScreen() {
  const q = useFetch<{ doc: Doc }>("/api/terms");
  const loc = useLocation();
  const [tab, setTab] = useState<Doc | null>(null);
  if (q.error)
    return (
      <PlainShell className="reading">
        <SubHeader back={t("screens.terms.default.back")} title={t("screens.terms.default.screen-title")} onBack={() => goBack("/settings")} />
        <ErrorState screen="terms" onRetry={q.reload} />
      </PlainShell>
    );
  if (!q.data)
    return (
      <PlainShell className="reading">
        <SubHeader back={t("screens.terms.default.back")} title={t("screens.terms.default.screen-title")} onBack={() => goBack("/settings")} />
        <SkeletonRows label={t("screens.terms.loading.label")} panels={["text"]} className="sk-terms" />
      </PlainShell>
    );
  const doc: Doc = tab ?? (loc.params.get("doc") === "privacy" ? "privacy" : q.data.doc);
  const k = doc === "terms" ? "default" : "privacy";
  const body = `screens.terms.${k}.terms-body`;
  return (
    <PlainShell className="reading">
      <SubHeader back={t(`screens.terms.${k}.back`)} title={t(`screens.terms.${k}.screen-title`)} onBack={() => goBack("/settings")} />
      <SegmentedControl.Root value={doc} onValueChange={(v) => setTab(v as Doc)} aria-label={t(`screens.terms.${k}.screen-title`)}>
        <SegmentedControl.Indicator />
        <SegmentedControl.Item value="terms" data-testid="tab-terms">
          <SegmentedControl.ItemHiddenInput />
          {t(`screens.terms.${k}.tab-terms`)}
        </SegmentedControl.Item>
        <SegmentedControl.Item value="privacy" data-testid="tab-privacy">
          <SegmentedControl.ItemHiddenInput />
          {t(`screens.terms.${k}.tab-privacy`)}
        </SegmentedControl.Item>
      </SegmentedControl.Root>
      <article className="legal">
        <p>{t(`${body}.intro`)}</p>
        {clauseKeys(body).map((c) => (
          <section key={c}>
            <h2>{t(`${body}.${c}.title`)}</h2>
            <p>{t(`${body}.${c}.body`)}</p>
          </section>
        ))}
        <p className="legal-note">{t(`${body}.notice`)}</p>
      </article>
    </PlainShell>
  );
}
