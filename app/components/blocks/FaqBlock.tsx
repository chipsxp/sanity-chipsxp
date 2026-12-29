import { Heading, Text, Container, Box } from "@radix-ui/themes";
import { PAGE_QUERY_RESULT } from "@/sanity.types";

export type FaqBlockData = Extract<
  NonNullable<NonNullable<PAGE_QUERY_RESULT>["pageBuilder"]>[number],
  { _type: "faqBlock" }
>;

export function FaqBlock({ data }: { data: FaqBlockData }) {
  const questions = data.questions || [];
  if (questions.length === 0) return <></>;

  return (
    <Container size="3" py="7">
      {data.title && (
        <Heading size="6" mb="4">
          {data.title}
        </Heading>
      )}
      <Box className="flex flex-col gap-2">
        {questions.map((item, index) => (
          <details
            key={item._key || index}
            className="group rounded-lg border border-gray-a4 bg-surface p-4 transition-shadow focus-within:shadow-outline"
          >
            <summary className="cursor-pointer list-none font-medium text-high marker:hidden [&::-webkit-details-marker]:hidden">
              {item.question || `Question ${index + 1}`}
            </summary>
            <Text as="p" size="2" color="gray" mt="3" className="whitespace-pre-line">
              {item.answer || "No answer provided."}
            </Text>
          </details>
        ))}
      </Box>
    </Container>
  );
}