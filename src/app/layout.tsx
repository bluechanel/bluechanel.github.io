import "./globals.css";
import { GoogleAnalytics } from "@next/third-parties/google";
import type { Metadata } from "next";
import type { FC, ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import Script from "next/script";
import { SITE_URL, DEFAULT_OG_IMAGE } from "@/lib/site";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    icons: {
        // favicon-32 / apple-touch-icon 由 optimize-images.mjs 构建前从 favicon.png 生成
        icon: [
            { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
            { url: "/favicon.png", sizes: "250x250", type: "image/png" },
        ],
        apple: "/apple-touch-icon.png",
    },
    title: {
        template: "%s | Wiley Blog",
        default: "Wiley Blog | AI/LLM developer blog",
    },
    description:
        "一个专注于人工智能、大型语言模型开发和前沿技术见解的技术博客。分享在人工智能和大型语言模型方面的实践经验和深入分析。涉及的技术栈包括，LangGraph，RAG，Agent，MCP，Python，NextJS，LLM等",
    keywords: [
        "AI",
        "LLM",
        "Machine Learning",
        "Artificial Intelligence",
        "Developer Blog",
        "Technical Writing",
        "Programming",
    ],
    authors: [{ name: "Wiley Zhang" }],
    creator: "Wiley Zhang",
    publisher: "Wiley Zhang",
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
    openGraph: {
        type: "website",
        locale: "zh_CN",
        title: "Wiley Blog | AI/LLM developer blog",
        description:
            "一个专注于人工智能、大型语言模型开发和前沿技术见解的技术博客。分享在人工智能和大型语言模型方面的实践经验和深入分析。涉及的技术栈包括，LangGraph，RAG，Agent，MCP，Python，NextJS，LLM等",
        siteName: "Wiley Blog",
        images: [
            {
                url: DEFAULT_OG_IMAGE,
                width: 1200,
                height: 630,
                alt: "Wiley Blog | AI/LLM developer blog",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "Wiley Blog | AI/LLM developer blog",
        description:
            "一个专注于人工智能、大型语言模型开发和前沿技术见解的技术博客。分享在人工智能和大型语言模型方面的实践经验和深入分析。涉及的技术栈包括，LangGraph，RAG，Agent，MCP，Python，NextJS，LLM等",
        creator: "@wileyzhang",
    },
    alternates: {
        types: {
            "application/rss+xml": `${SITE_URL}/feed.xml`,
        },
    },
    verification: {
        google: "m9WkslZ46bN3h4BjbYDbDkPOTvaTuDgVtZnUez_AXPc",
    },
};

const RootLayout: FC<{ children: ReactNode }> = async ({ children }) => {
    return (
        <html lang="zh-CN" dir="ltr" suppressHydrationWarning>
            <GoogleAnalytics gaId="G-9QC19VEKH0" />
            <body className="flex-1 w-full max-w-6xl mx-auto px-4 lg:px-8 min-h-screen flex flex-col bg-gray-100 dark:bg-gray-950">
                <Script
                    src="https://cse.google.com/cse.js?cx=c6e457987f34a4272"
                    strategy="afterInteractive"
                />
                <ThemeProvider>
                    <Navbar />
                    <main className="flex-1">{children}</main>
                    <Footer className="mt-10" />
                </ThemeProvider>
            </body>
        </html>
    );
};

export default RootLayout;
