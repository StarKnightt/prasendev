import { getBlogPosts, getPost } from "@/data/blog";
import { DATA } from "@/data/resume";
import { formatDate } from "@/lib/utils";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BlogInteractions } from "@/components/blog-interactions";
import { PagePrompt } from "@/components/page-prompt";
import { BlogArticle } from "@/components/blog-article";
import { BreadcrumbJsonLd } from "@/components/breadcrumb-jsonld";
import { TableOfContents } from "@/components/table-of-contents";

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(
  props: {
    params: Promise<{
      slug: string;
    }>;
  }
): Promise<Metadata | undefined> {
  const params = await props.params;
  let post = await getPost(params.slug);

  let {
    title,
    publishedAt: publishedTime,
    updatedAt: modifiedTime,
    summary: description,
    image,
  } = post.metadata;
  let ogImage = image ? `${DATA.url}${image}` : `${DATA.url}/api/og?title=${encodeURIComponent(title)}`;

  return {
    title,
    description,
    alternates: {
      canonical: `${DATA.url}/blog/${post.slug}`,
    },
    openGraph: {
      title,
      description,
      type: "article",
      publishedTime,
      ...(modifiedTime && { modifiedTime }),
      url: `${DATA.url}/blog/${post.slug}`,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
      creator: "@prasenx",
    },
  };
}

export default async function Blog(
  props: {
    params: Promise<{
      slug: string;
    }>;
  }
) {
  const params = await props.params;
  let post = await getPost(params.slug);

  if (!post) {
    notFound();
  }

  return (
    <section id="blog">
      <BreadcrumbJsonLd items={[{ name: "Blog", href: "/blog" }, { name: post.metadata.title, href: `/blog/${post.slug}` }]} />
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.metadata.title,
            datePublished: post.metadata.publishedAt,
            dateModified: post.metadata.updatedAt ?? post.metadata.publishedAt,
            description: post.metadata.summary,
            image: post.metadata.image
              ? `${DATA.url}${post.metadata.image}`
              : `${DATA.url}/og?title=${post.metadata.title}`,
            url: `${DATA.url}/blog/${post.slug}`,
            author: {
              "@type": "Person",
              name: DATA.name,
            },
          }),
        }}
      />
      <h1 className="title text-3xl sm:text-4xl leading-tight max-w-[650px]">
        {post.metadata.title}
      </h1>
      <div className="flex justify-between items-center mt-2 mb-8 text-sm max-w-[650px]">
        <Suspense fallback={<p className="h-5" />}>
          <p className="text-sm text-muted-foreground">
            <time dateTime={post.metadata.publishedAt}>
              {formatDate(post.metadata.publishedAt)}
            </time>
            {post.metadata.updatedAt && (
              <>
                {" "}&middot;{" "}
                <time dateTime={post.metadata.updatedAt}>
                  Updated {formatDate(post.metadata.updatedAt)}
                </time>
              </>
            )}{" "}
            &middot; {post.metadata.readingTime}
          </p>
        </Suspense>
      </div>
      <div className="relative">
        <BlogArticle html={post.source} />
        {post.toc.length >= 2 && <TableOfContents headings={post.toc} />}
      </div>
      <div className="mt-14 max-w-[650px]">
        <PagePrompt to="lab" title="Want to play the games I build?" narrow />
      </div>
      <BlogInteractions slug={params.slug} />
    </section>
  );
}
