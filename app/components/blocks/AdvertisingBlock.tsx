import { Text, Container, Card, Inset, Box } from "@radix-ui/themes";
import { Image } from "next-sanity/image";
import { PAGE_QUERY_RESULT } from "@/sanity.types";

export type AdvertisingBlockData = Extract<
  NonNullable<NonNullable<PAGE_QUERY_RESULT>["pageBuilder"]>[number],
  { _type: "advertisingBlock" }
>;

export function AdvertisingBlock({ data }: { data: AdvertisingBlockData }) {
  const image = data.promotionalImage;
  const hasImage = Boolean(image?.asset);
  // Affiliate link takes precedence; fall back to the image's own link field
  const href = data.affiliateLink || image?.link;

  const imageEl = image?.asset ? (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: 280,
        backgroundColor: "var(--gray-5)",
      }}
    >
      <Image
        src={image}
        alt={image.alt || "Promotional image"}
        fill
        sizes="(max-width: 768px) 100vw, 720px"
        style={{ objectFit: "cover" }}
        placeholder="blur"
      />
    </div>
  ) : undefined;

  return (
    <Container size="3" py="5">
      <Card size="2">
        {imageEl && (
          <Inset clip="padding-box" side="top" pb="current">
            {href ? (
              <a
                href={href}
                target="_blank"
                rel="sponsored noopener noreferrer"
                aria-label="Advertisement — open in new tab"
              >
                {imageEl}
              </a>
            ) : (
              imageEl
            )}
          </Inset>
        )}
        <Box p="2">
          {href && !hasImage && (
            <a href={href} target="_blank" rel="sponsored noopener noreferrer">
              <Text weight="medium">View promotion</Text>
            </a>
          )}
          {data.description && (
            <Text as="p" size="2" color="gray" mt={href && !hasImage ? "2" : "0"}>
              {data.description}
            </Text>
          )}
        </Box>
      </Card>
    </Container>
  );
}