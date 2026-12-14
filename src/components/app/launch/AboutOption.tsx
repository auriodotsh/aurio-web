"use client";
import { useLang } from "@/lib/i18n";
import { Option, type OptionProps } from "./Option";

export type About = { text: string; x: string; tg: string; web: string };
export const EMPTY_ABOUT: About = { text: "", x: "", tg: "", web: "" };

export function AboutOption({
  about,
  onChange,
  ...panel
}: Pick<OptionProps, "open" | "setOpen"> & { about: About; onChange: (about: About) => void }) {
  const { t } = useLang();
  const field = (key: keyof About, label: string, placeholder?: string) => (
    <label className="field">
      <span>{label}</span>
      <input
        value={about[key]}
        maxLength={key === "text" ? 140 : 200}
        placeholder={placeholder}
        onChange={(e) => onChange({ ...about, [key]: e.target.value })}
      />
    </label>
  );
  return (
    <Option
      id="about"
      icon="text"
      title={t("About and links", "介绍与链接")}
      text={t("Description, X, Telegram and website.", "简介、X、Telegram 和官网。")}
      value={Object.values(about).some(Boolean) ? t("Added", "已添加") : undefined}
      {...panel}
    >
      {field("text", t("Short description", "简短介绍"))}
      <div className="three">
        {field("x", "X", "x.com/…")}
        {field("tg", "Telegram", "t.me/…")}
        {field("web", t("Website", "官网"), "https://")}
      </div>
    </Option>
  );
}
