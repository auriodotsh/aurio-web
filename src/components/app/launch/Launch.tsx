"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui";
import { useLang } from "@/lib/i18n";
import {
  PRESETS,
  type Preset,
  type Setup,
  copyFine,
  creatorsValid,
  fit,
  isExtra,
  preset,
  tickerReads,
  withExtra,
} from "@/lib/launch";
import { LAUNCHES_OPEN } from "@/lib/launch-status";
import { useListed } from "@/lib/listed";
import { CoinArt } from "../CoinArt";
import { Picture } from "../Picture";
import { AboutOption, EMPTY_ABOUT } from "./AboutOption";
import { FairRules } from "./FairRules";
import { FeeOption } from "./FeeOption";
import { FirstBuyOption } from "./FirstBuyOption";
import { FloorOption } from "./FloorOption";
import { LockOption } from "./LockOption";
import { MakerOption } from "./MakerOption";
import type { Section } from "./Option";
import { PairOption } from "./PairOption";
import { Review } from "./Review";
import { TakeoverOption } from "./TakeoverOption";
import { TollOption } from "./TollOption";

type Errors = { image?: string; name?: string; ticker?: string; creators?: string };

export function Launch() {
  const { t } = useLang();
  const coins = useListed();
  // the landing page links here with one feature already switched on
  const query = useSearchParams().get("with");
  const extra = isExtra(query) ? query : null;
  const [setup, setSetup] = useState<Setup>(() => (extra ? withExtra(extra) : preset("simple")));
  const [chosen, setChosen] = useState<Preset | null>(extra ? null : "simple");
  const [open, setOpen] = useState<Section | null>(extra);
  const [image, setImage] = useState<string>();
  const [name, setName] = useState("");
  const [ticker, setTicker] = useState("");
  const [about, setAbout] = useState(EMPTY_ABOUT);
  const [errors, setErrors] = useState<Errors>({});
  const [closed, setClosed] = useState(false);

  const clear = (key: keyof Errors) => setErrors((e) => ({ ...e, [key]: undefined }));
  const update = (change: Partial<Setup>) => {
    setChosen(null);
    setSetup((current) => fit({ ...current, ...change }));
    if (change.creators) clear("creators");
  };
  const pick = (p: Preset) => {
    setSetup(preset(p));
    setChosen(p);
    setOpen(null);
    clear("creators");
  };
  const option = { setup, update, open, setOpen };

  const original = coins.find((c) => c.ticker.toLowerCase() === ticker.trim().toLowerCase());
  const reuseFee = original ? copyFine(original.mins) : 0;

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found: Errors = {
      image: image ? undefined : t("Upload an image.", "请上传图片。"),
      name: name.trim() ? undefined : t("Enter a name.", "请填写名称。"),
      ticker: !ticker.trim()
        ? t("Enter a ticker.", "请填写代币符号。")
        : tickerReads(ticker.trim())
          ? undefined
          : t(
              "Use letters, numbers, Chinese, Japanese, Korean or emoji.",
              "请使用字母、数字、中文、日文、韩文或表情符号。",
            ),
      creators: creatorsValid(setup)
        ? undefined
        : t(
            "Enter a valid address for each wallet. Shares must total 100%.",
            "请为每个钱包填写有效地址，且比例合计为 100%。",
          ),
    };
    setErrors(found);
    const first = (["image", "name", "ticker"] as const).find((key) => found[key]);
    if (first) return document.getElementById(`f-${first}`)?.focus();
    if (found.creators) return setOpen("fee");
    // this public site sends nothing: see LAUNCHES_OPEN
    if (!LAUNCHES_OPEN) setClosed(true);
  };

  const presets: Record<Preset, [string, string]> = {
    simple: [t("Standard", "标准"), t("Fair rules and a fee split", "公平规则与手续费分配")],
    meme: [t("Meme", "Meme"), t("A funded Maker and a holders' part", "Maker 预存资金，持币者分成")],
    project: [t("Project", "项目"), t("Floor, creator lock and Exit Toll", "托底、创建者锁仓、离场费")],
    bare: [t("Basic", "基础"), t("Fair launch rules only", "仅公平发射规则")],
  };

  return (
    <form className="launch" onSubmit={submit} noValidate>
      <div className="title">
        <div>
          <h1>{t("Launch a coin", "发射代币")}</h1>
          <p>
            {t(
              "Image, name and ticker are required. All other settings are optional.",
              "图片、名称和代币符号为必填，其余设置均为可选。",
            )}
          </p>
        </div>
      </div>
      <div className="launch-grid">
        <div className="launch-form">
          <div className="idrow">
            <Picture
              bad={errors.image}
              onChange={(url) => {
                setImage(url);
                clear("image");
              }}
            />
            <div className="idcol">
              <label className="field">
                <span>{t("Name", "名称")}</span>
                <input
                  id="f-name"
                  value={name}
                  maxLength={32}
                  autoComplete="off"
                  aria-invalid={!!errors.name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clear("name");
                  }}
                />
                {errors.name && <em className="bad">{errors.name}</em>}
              </label>
              <label className="field">
                <span>{t("Ticker", "代币符号")}</span>
                <input
                  id="f-ticker"
                  value={ticker}
                  maxLength={12}
                  autoComplete="off"
                  spellCheck={false}
                  aria-invalid={!!errors.ticker}
                  onChange={(e) => {
                    setTicker(e.target.value.toUpperCase().replace(/[\s$]/g, ""));
                    clear("ticker");
                  }}
                />
                {errors.ticker && <em className="bad">{errors.ticker}</em>}
              </label>
            </div>
          </div>
          {original && (
            <div className="copy-note" role="status">
              <CoinArt look={original.look} size={40} round />
              <p>
                {reuseFee
                  ? t(
                      `${original.ticker} is in use by ${original.name}. Reusing it costs ${reuseFee} BNB, paid to that coin's Maker, and your coin will be marked as a copy.`,
                      `${original.ticker} 已被「${original.name}」使用。重复使用需支付 ${reuseFee} BNB，归入该代币的 Maker，你的代币会标记为仿盘。`,
                    )
                  : t(
                      `${original.ticker} was first used by ${original.name} more than a week ago. There is no fee, but your coin will be marked as a copy.`,
                      `${original.ticker} 已被「${original.name}」使用超过一周，无需付费，但你的代币仍会标记为仿盘。`,
                    )}
              </p>
            </div>
          )}

          <FairRules />

          <h2 className="opts-h">{t("Presets", "预设方案")}</h2>
          <div className="presets" role="group" aria-label={t("Presets", "预设方案")}>
            {PRESETS.map((p) => (
              <button key={p} type="button" aria-pressed={chosen === p} onClick={() => pick(p)}>
                <b>{presets[p][0]}</b>
                <span>{presets[p][1]}</span>
              </button>
            ))}
          </div>

          <h2 className="opts-h">{t("Optional settings", "可选设置")}</h2>

          <FirstBuyOption {...option} />
          <FeeOption {...option} error={errors.creators} />
          <PairOption {...option} />
          <FloorOption {...option} />
          <MakerOption {...option} />
          <TollOption {...option} />
          <LockOption {...option} />
          <TakeoverOption {...option} />
          <AboutOption about={about} onChange={setAbout} open={open} setOpen={setOpen} />

          <p className="later">
            <Icon name="lock" />
            <span>
              <b>{t("Perps", "永续合约")}</b>{" "}
              {t("for graduated coins are planned, not built.", "面向已毕业代币，仍在规划中，尚未开发。")}
            </span>
          </p>
        </div>

        <Review
          setup={setup}
          name={name.trim()}
          ticker={ticker}
          image={image}
          original={original}
          closed={closed}
        />
      </div>
    </form>
  );
}
