import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeStringify from "rehype-stringify";

export type Essay = {
  id: string;
  title: string;
  subheading: string;
  series: string;
  date: string;
  readTime: string;
  excerpt: string;
  bodyHtml: string;
};

type Frontmatter = {
  title?: string;
  subheading?: string;
  date?: string;
  series?: string;
  readTime?: string;
  excerpt?: string;
};

const ESSAYS_DIR = path.join(process.cwd(), "content", "essays");

function fallbackExcerpt(markdown: string): string {
  const clean = markdown
    .replaceAll(/[#>*_`~\-]/g, "")
    .replaceAll(/\s+/g, " ")
    .trim();
  return clean.length <= 180 ? clean : `${clean.slice(0, 177)}...`;
}

function youtubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.replace("/", "").trim();
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }

    if (host.endsWith("youtube.com")) {
      if (parsed.pathname === "/watch") {
        const id = parsed.searchParams.get("v");
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }

      if (parsed.pathname.startsWith("/embed/")) {
        const id = parsed.pathname.split("/embed/")[1];
        return id ? `https://www.youtube.com/embed/${id}` : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

function driveEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.toLowerCase().includes("drive.google.com")) return null;

    const match = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    if (match?.[1]) return `https://drive.google.com/file/d/${match[1]}/preview`;

    const id = parsed.searchParams.get("id");
    return id ? `https://drive.google.com/file/d/${id}/preview` : null;
  } catch {
    return null;
  }
}

function transformEmbeds(markdown: string): string {
  return markdown
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;

      const youtube = youtubeEmbedUrl(trimmed);
      if (youtube) {
        return `<div class="essay-embed"><iframe src="${youtube}" title="YouTube video" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>`;
      }

      const drive = driveEmbedUrl(trimmed);
      if (drive) {
        return `<div class="essay-embed"><iframe src="${drive}" title="Google Drive video" loading="lazy" allow="autoplay"></iframe></div>`;
      }

      return line;
    })
    .join("\n");
}

export async function getEssays(): Promise<Essay[]> {
  let files: string[] = [];

  try {
    files = await fs.readdir(ESSAYS_DIR);
  } catch {
    return [];
  }

  const markdownFiles = files.filter((name) => name.endsWith(".md"));

  const essays = await Promise.all(
    markdownFiles.map(async (filename) => {
      const absolutePath = path.join(ESSAYS_DIR, filename);
      const id = filename.replace(/\.md$/, "");
      const source = await fs.readFile(absolutePath, "utf8");
      const { data, content } = matter(source);
      const frontmatter = data as Frontmatter;

      const processed = await remark()
        .use(remarkGfm)
        .use(remarkRehype, { allowDangerousHtml: true })
        .use(rehypeRaw)
        .use(rehypeStringify)
        .process(transformEmbeds(content));
      const bodyHtml = processed.toString();

      return {
        id,
        title: frontmatter.title ?? id,
        subheading: frontmatter.subheading ?? "",
        series: frontmatter.series ?? "Essays",
        date: frontmatter.date ?? "",
        readTime: frontmatter.readTime ?? "",
        excerpt: frontmatter.excerpt ?? fallbackExcerpt(content),
        bodyHtml,
      } satisfies Essay;
    }),
  );

  return essays.sort((a, b) => b.date.localeCompare(a.date));
}
