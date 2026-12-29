import { Text, Container, Flex, Box } from "@radix-ui/themes";
import { Image } from "next-sanity/image";
import { PAGE_QUERY_RESULT } from "@/sanity.types";

export type SplitImageBlockData = Extract<
  NonNullable<NonNullable<PAGE_QUERY_RESULT>["pageBuilder"]>[number],
  { _type: "splitImageBlock" }
>;

export function SplitImageBlock({ data }: { data: SplitImageBlockData }) {
  const image = data.image;
  const isImageLeft = data.imagePosition === "left";

  const imageElement = image?.asset ? (
    <Image
      src={image}
      alt={image.alt || ""}
      width={500}
      sizes="(max-width: 768px) 100vw, 500px"
      placeholder="blur"
      style={{
        width: "100%",
        maxWidth: "500px",
        height: "auto",
        borderRadius: "var(--radius-4)",
        display: "block",
        margin: "0 auto",
      }}
    />
  ) : undefined;

  return (
    <Box py="9">
      <Container size="4">
        <Flex direction={{ initial: "column", md: isImageLeft ? "row" : "row-reverse" }} gap="6" align="center">
          {imageElement && (
            <Box style={{ flex: 1, display: "flex", justifyContent: "center", width: "100%", minWidth: 0 }}>
              {image?.link ? (
                <a href={image.link} target="_blank" rel="noopener noreferrer" style={{ display: "block", width: "100%", maxWidth: "500px" }}>
                  {imageElement}
                </a>
              ) : (
                <div style={{ width: "100%", maxWidth: "500px" }}>
                  {imageElement}
                </div>
              )}
            </Box>
          )}
          
          <Box flexShrink="0" style={{ flex: 1 }}>
            <Text size="6" color="gray" as="div" weight="bold">
              {data.description || "Missing Description"}
            </Text>
          </Box>
        </Flex>
      </Container>
    </Box>
  );
}
