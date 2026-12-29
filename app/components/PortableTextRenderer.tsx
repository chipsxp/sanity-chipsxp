import { PortableText, PortableTextReactComponents, PortableTextTypeComponentProps } from '@portabletext/react'
import { Image } from 'next-sanity/image'
import { HeroBlock, HeroBlockData } from './blocks/HeroBlock'
import { FeaturesBlock, FeaturesBlockData } from './blocks/FeaturesBlock'
import { SplitImageBlock, SplitImageBlockData } from './blocks/SplitImageBlock'
import { AdvertisingBlock, AdvertisingBlockData } from './blocks/AdvertisingBlock'
import { dataset, projectId } from '@/sanity/env'
import { ARTICLE_QUERY_RESULT, AccessibleImage } from '@/sanity.types';

const components: Partial<PortableTextReactComponents> = {
  types: {
    heroBlock: ({ value }: PortableTextTypeComponentProps<HeroBlockData>) => <HeroBlock data={value} />,
    featuresBlock: ({ value }: PortableTextTypeComponentProps<FeaturesBlockData>) => <FeaturesBlock data={value} />,
    accessibleImage: ({ value }: PortableTextTypeComponentProps<AccessibleImage>) => {
      if (!value?.asset) return undefined;
      const img = (
        <Image
          src={value}
          alt={value.alt || value.ariaLabel || ''}
          width={960}
          sizes="(max-width: 800px) 100vw, 800px"
          projectId={projectId}
          dataset={dataset}
          style={{ width: '100%', height: 'auto', borderRadius: 'var(--radius-4)', display: 'block' }}
        />
      );
      return (
        <div style={{ margin: '2rem 0' }}>
          {value.link ? (
            <a
              href={value.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={value.alt || value.ariaLabel || 'Open link'}
              style={{ display: 'block' }}
            >
              {img}
            </a>
          ) : (
            img
          )}
        </div>
      );
    },
    // Inline values carry undereferenced asset refs; next-sanity's Image
    // resolves them via projectId/dataset (same pattern as hero/features).
    advertisingBlock: ({ value }: PortableTextTypeComponentProps<AdvertisingBlockData>) => <AdvertisingBlock data={value} />,
    splitImageBlock: ({ value }: PortableTextTypeComponentProps<SplitImageBlockData>) => <SplitImageBlock data={value} />,
  },
}

type ArticleBody = NonNullable<ARTICLE_QUERY_RESULT>["body"];

export function PortableTextRenderer({ value }: { value: ArticleBody }) {
  if (!value) return <></>;
  return <PortableText value={value} components={components} />
}
