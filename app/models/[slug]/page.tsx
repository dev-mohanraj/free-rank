import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getRepository } from "@/lib/repo/factory";
import { EntityDetails } from "@/components/details/EntityDetails";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ scenario?: string }>;
};

export async function generateStaticParams() {
  const entities = await getRepository().getPublishedEntities();
  return entities.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entity = await getRepository().getEntityBySlug(slug);
  if (!entity?.isPublished) notFound();
  return {
    title: entity.name,
    description: `Explore ${entity.name} on FreeRank. Check provider access, licensing and available evidence before comparing alternatives for your next AI project.`.slice(0, 160),
    alternates: { canonical: `/models/${slug}` },
  };
}

export default async function ModelPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const repo = getRepository((await searchParams).scenario);
  const entity = await repo.getEntityBySlug(slug);
  if (!entity?.isPublished) notFound();
  return <EntityDetails entity={entity} repo={repo} />;
}
