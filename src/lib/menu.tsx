import type { ReactNode } from "react";
import { Menu } from "@seed-design/react";

export type MenuEntry = { label: string; onClick: () => void; testid: string; critical?: boolean };

/** 더보기 메뉴 — SEED Menu. 점 세 개 버튼이 트리거. children 이 있으면 점 세 개 대신 그 행 전체가 트리거(행 전체 누름 = 메뉴) */
export function MoreMenu({
  ariaLabel,
  triggerTestid,
  contentTestid,
  items,
  children,
  triggerClassName,
}: {
  ariaLabel: string;
  triggerTestid: string;
  contentTestid: string;
  items: MenuEntry[];
  children?: ReactNode;
  triggerClassName?: string;
}) {
  return (
    <Menu.Root placement="bottom-end" gutter={4} overflowPadding={16}>
      <Menu.Trigger className={children ? (triggerClassName ?? "row-trigger") : "more-btn"} aria-label={ariaLabel} data-testid={triggerTestid}>
        {children ?? (
          <span className="dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        )}
      </Menu.Trigger>
      <Menu.Positioner>
        <Menu.Content data-testid={contentTestid} className="more-pop">
          {items.map((it) => (
            <Menu.Item key={it.testid} onClick={it.onClick} data-testid={it.testid} className={it.critical ? "menu-critical" : undefined}>
              <Menu.ItemLabel>{it.label}</Menu.ItemLabel>
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Positioner>
    </Menu.Root>
  );
}
