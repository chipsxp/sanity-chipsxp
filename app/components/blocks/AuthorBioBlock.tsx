import { Text, Container, Card, Flex, Avatar } from "@radix-ui/themes";
import { urlFor } from "@/sanity/lib/image";
import { PAGE_QUERY_RESULT } from "@/sanity.types";

export type AuthorBioBlockData = Extract<
  NonNullable<NonNullable<PAGE_QUERY_RESULT>["pageBuilder"]>[number],
  { _type: "authorBioBlock" }
>;

export function AuthorBioBlock({ data }: { data: AuthorBioBlockData }) {
  const name = data.authorName || "Author";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const avatarUrl = data.avatar?.asset
    ? urlFor(data.avatar).width(128).height(128).url()
    : undefined;

  return (
    <Container size="3" py="5">
      <Card size="3">
        <Flex gap="4" align="center">
          <Avatar
            size="4"
            radius="full"
            src={avatarUrl}
            alt={data.avatar?.alt || `${name} avatar`}
            fallback={initials}
          />
          <div>
            <Text as="div" size="3" weight="bold">
              {name}
            </Text>
            {data.bio && (
              <Text as="p" size="2" color="gray" mt="1" className="whitespace-pre-line">
                {data.bio}
              </Text>
            )}
          </div>
        </Flex>
      </Card>
    </Container>
  );
}