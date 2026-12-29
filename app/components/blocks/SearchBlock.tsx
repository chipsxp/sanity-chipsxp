"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Heading, Container, TextField, Box, Text, Spinner, Flex } from "@radix-ui/themes";
import { browserClient } from "@/sanity/lib/browser";
import { SEARCH_QUERY } from "@/sanity/lib/queries";
import { PAGE_QUERY_RESULT, SEARCH_QUERY_RESULT } from "@/sanity.types";

export type SearchBlockData = Extract<
  NonNullable<NonNullable<PAGE_QUERY_RESULT>["pageBuilder"]>[number],
  { _type: "searchBlock" }
>;

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 300;

export function SearchBlock({ data }: { data: SearchBlockData }) {
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<SEARCH_QUERY_RESULT | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      const q = term.trim();
      if (q.length < MIN_QUERY_LENGTH) {
        setResults(undefined);
        setLoading(false);
        return;
      }

      try {
        const found = await browserClient.fetch(SEARCH_QUERY, { q });
        setResults(found);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [term]);

  return (
    <Container size="3" py="7">
      <Box maxWidth="560px" mx="auto">
        {data.title && (
          <Heading size="6" mb="3">
            {data.title}
          </Heading>
        )}
        <TextField.Root
          placeholder={data.placeholderText || "Search articles..."}
          value={term}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            const v = e.target.value;
            setTerm(v);
            if (v.trim().length >= MIN_QUERY_LENGTH) setLoading(true);
          }}
          aria-label="Search articles"
          size="3"
        />

        {loading && (
          <Flex gap="2" align="center" mt="3">
            <Spinner size="1" />
            <Text size="2" color="gray">
              Searching...
            </Text>
          </Flex>
        )}

        {!loading && results !== undefined && (
          <Box mt="3">
            {results.length === 0 ? (
              <Text size="2" color="gray">
                No articles found for &quot;{term.trim()}&quot;.
              </Text>
            ) : (
              <ul className="flex flex-col gap-2 list-none p-0 m-0">
                {results.map((article) => (
                  <li key={article._id}>
                    <Link
                      href={`/articles/${article.slug?.current || ""}`}
                      className="block rounded-lg border border-gray-a4 p-3 transition-colors hover:bg-surface-accent"
                    >
                      <Text as="div" size="3" weight="medium">
                        {article.title || "Untitled"}
                      </Text>
                      {article.excerpt && (
                        <Text as="p" size="2" color="gray" mt="1">
                          {article.excerpt}
                        </Text>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Box>
        )}
      </Box>
    </Container>
  );
}