import { Heading, Text, Container, Card, Inset } from "@radix-ui/themes";
import { Image } from "next-sanity/image";
import { PAGE_QUERY_RESULT } from "@/sanity.types";

export type FeaturesBlockData = Extract<
  NonNullable<NonNullable<PAGE_QUERY_RESULT>["pageBuilder"]>[number],
  { _type: "featuresBlock" }
>;

export function FeaturesBlock({ data }: { data: FeaturesBlockData }) {
  const image = data.featureImage;

  const imageEl = image?.asset ? (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: 300,
        backgroundColor: "var(--gray-5)",
      }}
    >
      <Image
        src={image}
        alt={image.alt || ""}
        fill
        sizes="(max-width: 768px) 100vw, 720px"
        style={{ objectFit: "cover" }}
        placeholder="blur"
      />
    </div>
  ) : undefined;

  return (
    <Container size="3" py="7">
      <Card size="4">
        {imageEl && (
          <Inset clip="padding-box" side="top" pb="current">
            {image?.link ? (
              <a
                href={image.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={image.alt || "Open link"}
                style={{ display: "block" }}
              >
                {imageEl}
              </a>
            ) : (
              imageEl
            )}
          </Inset>
        )}
        <Heading size="6" mb="2">
          {data.title || "Feature Title"}
        </Heading>
        <Text as="p" size="3" color="gray">
          {data.storyPitch || "Feature pitch goes here..."}
        </Text>
      </Card>
    </Container>
  );
}
