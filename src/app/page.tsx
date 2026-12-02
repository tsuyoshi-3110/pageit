"use client";

import { useEffect, useRef, useState } from "react";
import Head from "next/head";
import {
  motion,
  AnimatePresence,
  type Variants,
  type PanInfo,
} from "framer-motion";

/* ====== Motion variants ====== */
const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "tween", duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
};

const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 40 : -40,
    opacity: 0,
    scale: 0.98,
  }),
  center: { x: 0, opacity: 1, scale: 1, transition: { duration: 0.35 } },
  exit: (dir: number) => ({
    x: dir > 0 ? -40 : 40,
    opacity: 0,
    scale: 0.98,
    transition: { duration: 0.28 },
  }),
};

/* ====== Icons ====== */
function PlayIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden {...props}>
      <path d="M8 5v14l11-7-11-7z" fill="currentColor" />
    </svg>
  );
}
function PauseIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden {...props}>
      <path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor" />
    </svg>
  );
}

/* ====== Feature slideshow ====== */
function FeatureSlideshow({
  items,
  intervalMs = 3500,
}: {
  items: { title: string; body: string }[];
  intervalMs?: number;
}) {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const [pulse, setPulse] = useState<null | "play" | "pause">(null);
  const timer = useRef<NodeJS.Timeout | null>(null);
  const pulseTimer = useRef<NodeJS.Timeout | null>(null);
  const size = items.length;

  // --- タップ/スワイプ判定 ---
  const downRef = useRef<{ x: number; y: number; t: number } | null>(null);
  const didSwipeRef = useRef(false);
  const TAP_MAX_DIST = 8;
  const TAP_MAX_TIME = 300;

  const go = (next: number, direction: number) => {
    setDir(direction);
    setIndex(((next % size) + size) % size);
  };
  const next = () => go(index + 1, 1);
  const prev = () => go(index - 1, -1);

  useEffect(() => {
    if (paused) return;
    timer.current = setTimeout(next, intervalMs);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused, intervalMs]);

  const showPulse = (kind: "play" | "pause") => {
    if (pulseTimer.current) clearTimeout(pulseTimer.current);
    setPulse(kind);
    pulseTimer.current = setTimeout(() => setPulse(null), 650);
  };

  const togglePaused = () => {
    setPaused((p) => {
      const n = !p;
      showPulse(n ? "pause" : "play");
      return n;
    });
  };

  const SWIPE = { offset: 60, velocity: 500 };
  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const x = info.offset.x;
    const v = info.velocity.x;
    let swiped = false;
    if (x < -SWIPE.offset || v < -SWIPE.velocity) {
      next();
      swiped = true;
    } else if (x > SWIPE.offset || v > SWIPE.velocity) {
      prev();
      swiped = true;
    }
    if (swiped) {
      didSwipeRef.current = true;
      setTimeout(() => {
        didSwipeRef.current = false;
      }, 250);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    downRef.current = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!downRef.current) return;
    const dt = performance.now() - downRef.current.t;
    const dx = e.clientX - downRef.current.x;
    const dy = e.clientY - downRef.current.y;
    const dist = Math.hypot(dx, dy);
    downRef.current = null;
    if (didSwipeRef.current) return;
    if (dist <= TAP_MAX_DIST && dt <= TAP_MAX_TIME) togglePaused();
  };

  useEffect(
    () => () => {
      if (pulseTimer.current) clearTimeout(pulseTimer.current);
    },
    []
  );

  return (
    <div
      className="relative mx-auto w-full max-w-3xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Pageitの特長スライド"
    >
      <div className="relative rounded-2xl p-px bg-gradient-to-r from-white/50 via-white/20 to-white/50 shadow-[0_8px_30px_rgb(0_0_0_/_0.08)]">
        <div className="relative h-full rounded-2xl bg-white/25 backdrop-blur-xl">
          <AnimatePresence custom={dir} mode="wait">
            <motion.div
              key={index}
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.22}
              dragMomentum={false}
              onDragEnd={handleDragEnd}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              className="relative rounded-2xl ring-1 ring-white/40
                         p-4 sm:p-5 md:p-6
                         min-h-[140px] sm:min-h-[160px] md:min-h-[190px]
                         select-none cursor-grab active:cursor-grabbing touch-pan-y"
            >
              {/* トグル時アイコン */}
              <AnimatePresence>
                {pulse && (
                  <motion.div
                    key={pulse}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="pointer-events-none absolute inset-0 grid place-items-center"
                    aria-hidden
                  >
                    <div className="rounded-full bg-black/55 p-2.5 md:p-3 shadow-lg">
                      {pulse === "pause" ? (
                        <PauseIcon className="w-7 h-7 md:w-8 md:h-8 text-white" />
                      ) : (
                        <PlayIcon className="w-7 h-7 md:w-8 md:h-8 text-white" />
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <h3 className="font-semibold text-base sm:text-lg md:text-xl leading-tight text-gray-900 mb-1.5">
                {items[index].title}
              </h3>
              <p className="text-gray-800/90 text-sm sm:text-[15px] md:text-base leading-relaxed line-clamp-3 md:line-clamp-4">
                {items[index].body}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-2.5 text-center text-[11px] text-gray-700/80">
        タップで一時停止/再生、左右スワイプで移動
      </div>

      <div className="mt-3.5 flex items-center justify-center gap-2.5">
        {items.map((_, i) => {
          const active = i === index;
          return (
            <button
              key={i}
              aria-label={`スライド ${i + 1}`}
              aria-current={active ? "true" : undefined}
              onClick={() => go(i, i > index ? 1 : -1)}
              className={[
                "h-2.5 rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70",
                active
                  ? "w-7 bg-gray-900 shadow-sm ring-1 ring-white/60"
                  : "w-2.5 bg-gray-600/50 hover:bg-gray-700/60",
              ].join(" ")}
            />
          );
        })}
      </div>
    </div>
  );
}

/* ====== Page ====== */
export default function Home() {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true; // iOS/Safari対策
    const tryPlay = () => v.play().catch(() => {});
    if (v.readyState >= 2) {
      tryPlay();
    } else {
      const onCanPlay = () => {
        v.removeEventListener("canplay", onCanPlay);
        tryPlay();
      };
      v.addEventListener("canplay", onCanPlay);
    }
  }, []);

  const features = [
    {
      title: "🛠️ 作るのは運営におまかせ",
      body: "ページづくり・初期設定は運営がおこないます。パソコンが苦手でも、そのまま始められます。",
    },
    {
      title: "✏️ 更新は、見ているページでその場で",
      body: "商品・メニュー・お知らせは、そのページの「編集」ボタンから。スマホでいつでも直せます。",
    },
    {
      title: "🎥 トップ動画で雰囲気が伝わる",
      body: "来店前からお店の空気感が伝わる。撮影代行もご用意しています。",
    },
    {
      title: "🤖 AIがお客さまの質問に24時間回答",
      body: "メニュー・営業時間・予約方法などを、お店の情報をもとにAIが答えます。",
    },
    {
      title: "🌏 16言語で自動表示",
      body: "日本語で書くだけで、英語・中国語・韓国語など16言語に自動で翻訳して表示します。",
    },
    {
      title: "📅 予約もネット販売も",
      body: "予約カレンダーとネットショップを、必要なお店だけオンにして使えます。",
    },
    {
      title: "📈 アクセス解析とAIの改善提案",
      body: "何人が、いつ、どこから見たかがわかり、AIが次の一手を提案します。",
    },
    {
      title: "🔎 検索で見つけてもらう",
      body: "スマホ最適化・高速表示・Googleに出る内容の設定まで。見つかるための土台をそろえています。",
    },
  ];

  // 運営とオーナーの役割分担
  const howItWorks = [
    { who: "運営", title: "ページをつくる", body: "ヒアリングをもとに、ページの構成・デザイン・初期設定まで運営がおこないます。" },
    { who: "オーナー", title: "その場で更新する", body: "新メニューや休業日のお知らせは、見ているページからそのまま更新。業者に頼む待ち時間はありません。" },
    { who: "AI", title: "文章と案内を手伝う", body: "商品説明やお知らせ文の下書き、お客さまの質問への回答、外国語への翻訳をAIがおこないます。" },
  ];

  const aiSupportPoints = [
    "お店の情報（商品・メニュー・営業時間・住所など）をもとに、AIチャットが24時間お客さまに回答します。",
    "お店独自の言葉は「言葉と説明」のセットで覚えさせられます。AIが答えられなかった質問も、確認して教えれば次から答えます。",
    "わからないことは推測で答えず、お問い合わせへご案内します。",
    "商品説明・お知らせ文・ブログの下書きもAIがお手伝いします。",
    "AI機能は毎月500 AIコインの範囲で使えます（月額にふくまれます）。",
  ];

  return (
    <>
      <Head>
        <title>
          Pageit（ページット）｜作るのはおまかせ、更新はスマホでその場で
        </title>
        <meta
          name="description"
          content="Pageit（ページット）は、運営がホームページを作り、オーナーは見ているページからその場で更新できるホームページサービスです。AIチャット・16言語の自動翻訳・予約・ネット販売つきで月額3,980円（税抜）。"
        />
        <meta
          name="keywords"
          content="Pageit, ページット, ホームページ制作, ホームページ, 店舗, サロン, スマホ更新, AIチャット, 多言語, 予約, ネット販売"
        />
        <meta
          property="og:title"
          content="Pageit（ページット）｜作るのはおまかせ、更新はその場で"
        />
        <meta
          property="og:description"
          content="ホームページは運営が作成。更新は見ているページからスマホでその場で。AIチャット・16言語・予約・ネット販売つき。"
        />
        <meta
          property="og:image"
          content="https://www.pageit.shop/images/ogpImage.png"
        />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="ja_JP" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://www.pageit.shop/" />
        <meta
          name="google-site-verification"
          content="b2le0w60OVwzkCTsr2nc9z3Mdh5_MlfiFUQfsQXHo1w"
        />
        {/* 動画の事前読み込み */}
        <link rel="preload" as="video" href="/movie2.mp4" type="video/mp4" />
      </Head>

      <main
        className="relative min-h-screen bg-gradient-to-br from-sky-300 via-fuchsia-300 to-pink-300 overflow-hidden"
        role="main"
      >
        {/* 背景ブロブ */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-white/35 blur-3xl"
          initial={{ opacity: 0.15, x: 0, y: 0 }}
          animate={{ opacity: 0.25, x: [0, 15, -10, 0], y: [0, -10, 15, 0] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -bottom-28 -left-28 h-96 w-96 rounded-full bg-white/20 blur-3xl"
          initial={{ opacity: 0.12, x: 0, y: 0 }}
          animate={{ opacity: 0.2, x: [0, -12, 10, 0], y: [0, 14, -10, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        />

        <motion.div
          className="max-w-4xl mx-auto px-6 py-8 md:py-14 space-y-8 text-gray-800"
          variants={container}
          initial="hidden"
          animate="show"
        >
          {/* キャッチコピー */}
          <motion.section
            className="text-center space-y-4"
            variants={item}
            viewport={{ once: true, amount: 0.4 }}
          >
            <h1 className="text-[1.5rem] md:text-4xl font-extrabold leading-tight">
              <span className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-600 bg-clip-text text-transparent tracking-tight">
                作るのはおまかせ。<br className="sm:hidden" />更新は、見ているページでその場で。
              </span>
            </h1>
          </motion.section>

          {/* 動画カード */}
          <motion.div
            className="flex justify-center"
            variants={item}
            whileInView={{ opacity: 1, scale: 1 }}
            initial={{ opacity: 0, scale: 0.97 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5 }}
          >
            <div className="rounded-2xl p-[1.5px] bg-gradient-to-r from-white/50 via-white/20 to-white/50 shadow-[0_8px_30px_rgb(0_0_0_/_0.08)]">
              <div className="w-[280px] md:w-[380px] rounded-2xl overflow-hidden bg-black/25 backdrop-blur-xl ring-1 ring-white/40">
                <video
                  ref={videoRef}
                  src="/movie2.mp4"
                  autoPlay
                  muted
                  playsInline
                  loop
                  preload="auto"
                  poster="/images/iconImage.png"
                  className="w-full h-full object-cover"
                >
                  お使いのブラウザは video タグに対応していません。
                </video>
              </div>
            </div>
          </motion.div>

          {/* About */}
          <section
            id="about"
            aria-labelledby="about-title"
            className="text-center space-y-1"
          >
            <p className="text-lg text-gray-800/90 max-w-2xl mx-auto">
              Pageit（ページット）は、運営が作って、オーナーがかんたんに育てるホームページ。
            </p>
            <p className="text-lg text-gray-800/90 max-w-2xl mx-auto">
              今日のおすすめを、今日のうちにお客さまへ。
            </p>
          </section>

          {/* 特長（スライドショー） */}
          <section id="features" aria-labelledby="features-title">
            <motion.h2
              id="features-title"
              variants={item}
              className="text-2xl md:text-3xl font-semibold text-center mb-6"
            >
              Pageitの特長
            </motion.h2>
            <FeatureSlideshow items={features} intervalMs={3500} />
          </section>

          {/* 役割分担 */}
          <section id="how" aria-labelledby="how-title" className="mt-6">
            <motion.h2
              id="how-title"
              variants={item}
              className="text-2xl md:text-3xl font-semibold text-center mb-4"
            >
              運営・オーナー・AIの役割
            </motion.h2>
            <motion.ul variants={item} className="mx-auto grid max-w-3xl gap-3 md:grid-cols-3">
              {howItWorks.map((h) => (
                <li
                  key={h.who}
                  className="rounded-2xl p-5 bg-white/60 backdrop-blur ring-1 ring-white/50 shadow-[0_8px_30px_rgb(0_0_0_/_0.06)]"
                >
                  <p className="text-xs font-bold text-fuchsia-700">{h.who}</p>
                  <p className="mt-1 text-lg font-bold text-gray-900">{h.title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-gray-800/90">{h.body}</p>
                </li>
              ))}
            </motion.ul>
          </section>

          {/* AIサポート */}
          <section
            id="ai-support"
            aria-labelledby="ai-support-title"
            className="mt-6"
          >
            <motion.h2
              id="ai-support-title"
              variants={item}
              className="text-2xl md:text-3xl font-semibold text-center mb-4"
            >
              🤖 AIサポート
            </motion.h2>

            <motion.div
              variants={item}
              className="mx-auto max-w-3xl rounded-2xl p-5 md:p-6 bg-white/60 backdrop-blur ring-1 ring-white/50 shadow-[0_8px_30px_rgb(0_0_0_/_0.06)]"
            >
              <ul className="list-disc pl-6 space-y-2 text-[15px] md:text-base text-gray-900/90">
                {aiSupportPoints.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </motion.div>
          </section>

          {/* 料金 */}
          <section id="price" aria-labelledby="price-title" className="mt-6">
            <motion.h2
              id="price-title"
              variants={item}
              className="text-2xl md:text-3xl font-semibold text-center mb-4"
            >
              料金
            </motion.h2>
            <motion.div
              variants={item}
              className="mx-auto max-w-xl rounded-2xl p-5 md:p-6 bg-white/70 backdrop-blur ring-1 ring-white/50 shadow-[0_8px_30px_rgb(0_0_0_/_0.06)]"
            >
              <div className="text-center">
                <p className="text-sm font-bold text-gray-700">月額</p>
                <p className="mt-1 whitespace-nowrap text-4xl font-extrabold text-gray-900">
                  3,980<span className="text-lg">円</span>
                  <span className="ml-1 text-sm font-medium text-gray-600">（税抜）</span>
                </p>
                <p className="text-sm text-gray-600">税込 4,378円</p>
                <p className="mx-auto mt-3 inline-block rounded-full bg-fuchsia-100 px-3 py-1 text-xs font-bold text-fuchsia-800">
                  毎月 500 AIコイン付き
                </p>
                <p className="mt-3 text-sm text-gray-800">
                  Pageitの機能は、すべて月額にふくまれます。
                  <br />
                  ドメイン・サーバー・SSL（https）の費用もかかりません。
                </p>
              </div>

              <dl className="mt-5 divide-y divide-gray-200 border-t border-gray-200 text-sm">
                {[
                  { label: "初期費用", note: "ページづくり・初期設定", price: "30,000円", tax: "税込 33,000円" },
                  { label: "撮影代行", note: "ご希望の場合", price: "35,000円", tax: "税込 38,500円" },
                  { label: "編集代行", note: "ご希望の場合・1回", price: "15,000円", tax: "税込 16,500円" },
                  { label: "追加のAIコイン", note: "500コイン・6か月有効", price: "1,000円", tax: "税込 1,100円" },
                ].map((r) => (
                  <div key={r.label} className="flex items-center justify-between gap-3 py-3">
                    <dt>
                      <span className="block font-bold text-gray-900">{r.label}</span>
                      <span className="block text-xs text-gray-600">{r.note}</span>
                    </dt>
                    <dd className="text-right">
                      <span className="block whitespace-nowrap font-bold text-gray-900">{r.price}</span>
                      <span className="block whitespace-nowrap text-xs text-gray-600">{r.tax}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-xs text-gray-600">
                大きい金額は税抜、小さい金額は税込です。AIコインは毎月1日に500コインに戻ります（繰り越しはできません）。
              </p>
            </motion.div>
          </section>

          {/* CTA */}
          <motion.div
            className="text-center mt-2"
            variants={item}
            viewport={{ once: true, amount: 0.3 }}
          >
            <motion.a
              href="/contact"
              className="inline-block bg-gradient-to-r from-fuchsia-500 to-purple-600 text-white px-7 py-3 rounded-lg shadow-lg hover:shadow-xl transition will-change-transform"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
            >
              まずは無料相談 →
            </motion.a>
          </motion.div>
        </motion.div>
      </main>
    </>
  );
}
