import Link from "next/link";
import { Heading, Text, Container, Grid, Card, Box } from "@radix-ui/themes";
import { Image } from "next-sanity/image";
import { sanityFetch } from "@/sanity/lib/live";
import { ARTICLES_QUERY } from "@/sanity/lib/queries";
import { PAGE_QUERY_RESULT } from "@/sanity.types";

export type ArticleListBlockData = Extract<
  NonNullable<NonNullable<PAGE_QUERY_RESULT>["pageBuilder"]>[number],
  { _type: "articleListBlock" }
>;

export async function ArticleListBlock({ data }: { data: ArticleListBlockData }) {
  const limit = Math.min(Math.max(Math.round(data.limit ?? 3), 1), 12);
  const { data: articles } = await sanityFetch({
    query: ARTICLES_QUERY,
    params: { limit },
    stega: false,
  });

  return (
    <Container size="4" py="7">
      <Heading size="6" mb="4">
        {data.title || "Recent Articles"}
      </Heading>
      {(!articles || articles.length === 0) ? (
        <Text size="2" color="gray">
          No articles published yet.
        </Text>
      ) : (
        <Grid columns={{ initial: "1", sm: "2", md: "3" }} gap="4">
          {articles.map((article) => (
            <Card key={article._id} size="2">
              <Link
                href={`/articles/${article.slug?.current || ""}`}
                className="no-underline block h-full"
              >
                {article.coverImage?.asset && (
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      height: 160,
                      borderRadius: "calc(var(--radius-4) - var(--space-2))",
                      overflow: "hidden",
                      backgroundColor: "var(--gray-5)",
                    }}
                  >
                    <Image
                      src={article.coverImage}
                      alt={article.coverImage.alt || article.title || ""}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      style={{ objectFit: "cover" }}
                      placeholder="blur"
                    />
                  </div>
                )}
                <Box p="2" className="flex flex-col gap-1">
                  <Text as="div" size="3" weight="medium">
                    {article.title || "Untitled"}
                  </Text>
                  {article.publishedAt && (
                    <Text as="div" size="1" color="gray">
                      {new Date(article.publishedAt).toLocaleDateString()}
                    </Text>
                  )}
                  {article.excerpt && (
                    <Text as="p" size="2" color="gray">
                      {article.excerpt}
                    </Text>
                  )}
                </Box>
              </Link>
            </Card>
          ))}
        </Grid>
      )}
    </Container>
  );
}