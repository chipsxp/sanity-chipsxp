import { Heading, Text, Container, Flex, Box } from "@radix-ui/themes";
import { Image } from "next-sanity/image";
import { PAGE_QUERY_RESULT } from "@/sanity.types";

export type HeroBlockData = Extract<
  NonNullable<NonNullable<PAGE_QUERY_RESULT>["pageBuilder"]>[number],
  { _type: "heroBlock" }
>;

export function HeroBlock({ data }: { data: HeroBlockData }) {
  const heroImage = data.heroImage;

  const imageEl = heroImage?.asset ? (
    <Image
      src={heroImage}
      alt={heroImage.alt || ""}
      width={960}
      sizes="(max-width: 768px) 100vw, 50vw"
      placeholder="blur"
      preload
      loading="eager"
      style={{
        width: "100%",
        height: "auto",
        borderRadius: "var(--radius-4)",
        display: "block",
      }}
    />
  ) : undefined;

  return (
    <Box py="9" style={{ backgroundColor: "var(--accent-a3)" }}>
      <Container size="4">
        <Flex direction={{ initial: "column", md: "row" }} gap="6" align="center">
          <Box flexShrink="0" style={{ flex: 1 }}>
            <Heading size="9" mb="4">
              {data.pitch || "Missing Pitch"}
            </Heading>
            <Text size="5" color="gray">
              {data.answers || "Missing Answers/Subheadline"}
            </Text>
          </Box>

          {imageEl && (
            <Box style={{ flex: 1, minWidth: 0 }}>
              {heroImage?.link ? (
                <a
                  href={heroImage.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={heroImage.alt || "Open link"}
                  style={{ display: "block", width: "100%" }}
                >
                  {imageEl}
                </a>
              ) : (
                imageEl
              )}
            </Box>
          )}
        </Flex>
      </Container>
    </Box>
  );
}
