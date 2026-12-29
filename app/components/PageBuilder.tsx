import { PAGE_QUERY_RESULT } from "../../sanity.types";
import { HeroBlock } from "./blocks/HeroBlock";
import { FeaturesBlock } from "./blocks/FeaturesBlock";
import { TwoColumnLayoutBlock } from "./blocks/TwoColumnLayoutBlock";
import { SplitImageBlock } from "./blocks/SplitImageBlock";
import { FaqBlock } from "./blocks/FaqBlock";
import { AdvertisingBlock } from "./blocks/AdvertisingBlock";
import { AuthorBioBlock } from "./blocks/AuthorBioBlock";
import { SocialShareBlock } from "./blocks/SocialShareBlock";
import { SearchBlock } from "./blocks/SearchBlock";
import { ArticleListBlock } from "./blocks/ArticleListBlock";

type PageBuilderProps = {
  blocks: NonNullable<NonNullable<PAGE_QUERY_RESULT>["pageBuilder"]>;
};

type BlockType = NonNullable<NonNullable<PAGE_QUERY_RESULT>["pageBuilder"]>[number];

export function PageBuilder({ blocks }: PageBuilderProps) {
  if (!blocks || blocks.length === 0) return <></>;

  return (
    <div className="flex flex-col gap-12">
      {blocks.map((block: BlockType, index: number) => {
        switch (block._type) {
          case "heroBlock":
            return <HeroBlock key={block._key || index} data={block} />;
          case "featuresBlock":
            return <FeaturesBlock key={block._key || index} data={block} />;
          case "twoColumnLayout":
            return <TwoColumnLayoutBlock key={block._key || index} data={block} />;
          case "splitImageBlock":
            return <SplitImageBlock key={block._key || index} data={block} />;
          case "faqBlock":
            return <FaqBlock key={block._key || index} data={block} />;
          case "advertisingBlock":
            return <AdvertisingBlock key={block._key || index} data={block} />;
          case "authorBioBlock":
            return <AuthorBioBlock key={block._key || index} data={block} />;
          case "socialShareBlock":
            return <SocialShareBlock key={block._key || index} data={block} />;
          case "searchBlock":
            return <SearchBlock key={block._key || index} data={block} />;
          case "articleListBlock":
            return <ArticleListBlock key={block._key || index} data={block} />;
          default: {
            // All known block types are handled above; this guards against
            // future schema additions. Cast keeps the branch valid when the
            // union is exhaustively covered (block narrows to `never`).
            const unhandled = block as { _key?: string; _type?: string };
            return (
              <div key={unhandled._key || index} className="p-4 border border-dashed border-gray-400 text-gray-500 text-center">
                Unhandled block component: {unhandled._type}
              </div>
            );
          }
        }
      })}
    </div>
  );
}
