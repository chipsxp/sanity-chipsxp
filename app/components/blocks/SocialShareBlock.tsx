"use client";

import { Heading, Container, Flex, Button, Text } from "@radix-ui/themes";
import { PAGE_QUERY_RESULT } from "@/sanity.types";

export type SocialShareBlockData = Extract<
  NonNullable<NonNullable<PAGE_QUERY_RESULT>["pageBuilder"]>[number],
  { _type: "socialShareBlock" }
>;

type PlatformItem = NonNullable<SocialShareBlockData["platforms"]>[number];

function buildShareUrl(platform: string, url: string, title: string): string | undefined {
  const encUrl = encodeURIComponent(url);
  const encText = encodeURIComponent(title);
  switch (platform.toLowerCase()) {
    case "x":
    case "twitter":
      return `https://twitter.com/intent/tweet?url=${encUrl}&text=${encText}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encUrl}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${encUrl}`;
    case "whatsapp":
      return `https://wa.me/?text=${encText}%20${encUrl}`;
    case "email":
      return `mailto:?subject=${encText}&body=${encUrl}`;
    default:
      return undefined;
  }
}

export function SocialShareBlock({ data }: { data: SocialShareBlockData }) {
  const platforms = data.platforms || [];

  const handleClick = (item: PlatformItem) => {
    const pageUrl = typeof window !== "undefined" ? window.location.href : "";
    const shareTitle = data.ogTitle || document.title;
    const label = item.platform || "Share";

    if (label.toLowerCase() === "copy" || label.toLowerCase() === "copy link") {
      navigator.clipboard.writeText(pageUrl);
      return;
    }
    // Custom URL override from the editor wins over the built-in map
    const target = item.url || buildShareUrl(label, pageUrl, shareTitle);
    if (target) {
      window.open(target, "_blank", "noopener,noreferrer,width=600,height=500");
    }
  };

  if (platforms.length === 0) return <></>;

  return (
    <Container size="3" py="5">
      <Flex direction="column" gap="3" align="center">
        <Heading size="4">Share this page</Heading>
        {data.ogDescription && (
          <Text size="2" color="gray" align="center">
            {data.ogDescription}
          </Text>
        )}
        <Flex gap="2" wrap="wrap" justify="center">
          {platforms.map((item, index) => {
            const label = item.platform || "Share";
            return (
              <Button
                key={item._key || index}
                variant="soft"
                radius="full"
                onClick={() => handleClick(item)}
                aria-label={`Share on ${label}`}
              >
                {label}
              </Button>
            );
          })}
        </Flex>
      </Flex>
    </Container>
  );
}