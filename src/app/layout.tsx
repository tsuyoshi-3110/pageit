import "./globals.css";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title:
    "Pageit（ページット）｜作るのはおまかせ、更新はスマホでその場で",
  description:
    "Pageit（ページット）は、運営がホームページを作り、オーナーは見ているページからその場で更新できる店舗向けホームページサービスです。AIチャット・16言語の自動翻訳・予約・ネット販売つきで月額3,980円（税抜）。",
  keywords: [
    "Pageit",
    "ページット",
    "ホームページ制作",
    "サブスクHP",
    "AIチャット",
    "多言語 ホームページ",
    "スマホ対応ホームページ",
    "動画ホームページ",
    "AI自動生成",
    "中小企業 ホームページ",
    "店舗向けホームページ",
  ],
  authors: [{ name: "Pageit開発チーム" }],
  openGraph: {
    title: "Pageit（ページット）｜作るのはおまかせ、更新はその場で",
    description:
      "ホームページは運営が作成。更新は見ているページからスマホでその場で。AIチャット・16言語・予約・ネット販売つきの「Pageit（ページット）」。",
    url: "https://www.pageit.shop",
    siteName: "Pageit（ページット）",
    type: "website",
    images: [
      {
        url: "https://www.pageit.shop/images/ogpImage.png",
        width: 1200,
        height: 630,
        alt: "Pageit（ページット） OGP画像",
      },
    ],
  },
  alternates: {
    canonical: "https://www.pageit.shop",
  },
  metadataBase: new URL("https://www.pageit.shop"),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <head>
        <meta
          name="google-site-verification"
          content="b2le0w60OVwzkCTsr2nc9z3Mdh5_MlfiFUQfsQXHo1w"
        />
      </head>
      <body>
        <Navbar />
        {children}
      </body>
    </html>
  );
}
