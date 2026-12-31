import React, { Suspense } from 'react';
import { GadgetCard } from '@/components/gadgets/gadget-card';
import { products } from '@/data/products';
import { DATA } from '@/data/resume';
import Reveal from "@/components/motion/reveal";
import { GadgetSkeleton } from "@/components/skeletons/gadget-skeleton";
import { Cpu, Smartphone, Headphones, Wrench, ArrowUpRight } from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { GadgetsFilter } from '@/components/gadgets/gadgets-filter';
import { BreadcrumbJsonLd } from "@/components/breadcrumb-jsonld";
import { PagePrompt } from "@/components/page-prompt";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gadgets",
  description: "The gear behind my work: PC build, peripherals, and the software I use daily as a creative engineer, with honest picks and recommendations.",
  alternates: {
    canonical: `${DATA.url}/gadgets`,
  },
  openGraph: {
    title: "Gadgets & Setup | Prasenjit Nayak",
    description: "The gear behind my work: PC build, peripherals, and the software I use daily as a creative engineer, with honest picks and recommendations.",
    url: `${DATA.url}/gadgets`,
    images: [{ url: `${DATA.url}/api/og?title=Gadgets%20%26%20Setup&type=page`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Gadgets & Setup | Prasenjit Nayak",
    description: "The gear behind my work: PC build, peripherals, and the software I use daily as a creative engineer, with honest picks and recommendations.",
    images: [`${DATA.url}/api/og?title=Gadgets%20%26%20Setup&type=page`],
  },
};

const categoryConfig: Record<string, { icon: React.ElementType; order: number }> = {
  'PC Components': { icon: Cpu, order: 1 },
  'Peripherals': { icon: Headphones, order: 2 },
  'Mobile': { icon: Smartphone, order: 3 },
};

const toolCategories = Array.from(new Set(DATA.tools.map((tool) => tool.category)));

export default function GadgetsPage() {
  const productsByCategory = products.reduce((acc, product) => {
    if (!acc[product.category]) {
      acc[product.category] = [];
    }
    acc[product.category].push(product);
    return acc;
  }, {} as Record<string, typeof products>);

  const sortedCategories = Object.keys(productsByCategory).sort((a, b) => {
    const orderA = categoryConfig[a]?.order ?? 99;
    const orderB = categoryConfig[b]?.order ?? 99;
    return orderA - orderB;
  });

  const hardwareContent = (
    <div className="space-y-16">
      {sortedCategories.map((category, categoryIndex) => {
        const CategoryIcon = categoryConfig[category]?.icon ?? Cpu;
        const categoryProducts = productsByCategory[category];

        return (
          <Reveal key={category} delay={0.1 * categoryIndex}>
            <section>
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2.5 rounded-xl bg-primary/10">
                  <CategoryIcon className="size-5 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl">{category}</h2>
                  <p className="text-sm text-muted-foreground">
                    {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {categoryProducts.map((product, index) => (
                  <Reveal key={product.id} delay={0.05 * index} inView>
                    <GadgetCard product={product} />
                  </Reveal>
                ))}
              </div>
            </section>
          </Reveal>
        );
      })}
    </div>
  );

  const softwareContent = (
    <div>
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 rounded-xl bg-primary/10">
          <Wrench className="size-5 text-primary" />
        </div>
        <div>
          <h2 className="text-2xl">Tools & Software</h2>
          <p className="text-sm text-muted-foreground">
            Apps and software I use to code and stay productive.
          </p>
        </div>
      </div>

      <div className="space-y-10">
        {toolCategories.map((category) => (
          <section key={category}>
            <h3 className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {category}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {DATA.tools.filter((tool) => tool.category === category).map((tool, index) => (
                <Reveal key={tool.name} delay={0.04 * index} inView>
                  <a
                    href={tool.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-4 rounded-xl border border-border/60 bg-card p-4 shadow-sm dark:border-border/40 dark:bg-zinc-900/90 transition-all duration-200 hover:-translate-y-0.5 hover:border-border hover:shadow-md dark:hover:bg-zinc-800/90"
                  >
                    <div className="rounded-lg border border-border/50 bg-muted/50 p-2 shrink-0">
                      {"customIcon" in tool ? (
                        <tool.customIcon className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      ) : (
                        <FontAwesomeIcon icon={tool.icon} className="size-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm group-hover:text-primary transition-colors">
                        {tool.name}
                      </h4>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                        {tool.description}
                      </p>
                    </div>
                    <ArrowUpRight className="size-4 shrink-0 mt-0.5 text-muted-foreground/40 group-hover:text-foreground transition-colors" />
                  </a>
                </Reveal>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );

  return (
    <div className="container max-w-5xl mx-auto px-4 py-12">
      <BreadcrumbJsonLd items={[{ name: "Gadgets", href: "/gadgets" }]} />
      <Suspense fallback={<GadgetSkeleton />}>
        <Reveal>
          <div className="max-w-3xl mx-auto mb-12 text-center space-y-4">
            <h1 className="text-4xl sm:text-5xl">My Tech Setup</h1>
            <p className="text-muted-foreground text-lg leading-relaxed">
              Products I personally use and recommend. Buying through my affiliate links helps support my work.
            </p>
          </div>
        </Reveal>

        <GadgetsFilter
          hardware={hardwareContent}
          software={softwareContent}
        />
      </Suspense>

      <Reveal className="mt-16">
        <PagePrompt to="projects" title="Want to see what I build with all this?" />
      </Reveal>
    </div>
  );
}
