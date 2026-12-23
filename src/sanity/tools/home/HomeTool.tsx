"use client";

import { HomeIcon } from "@sanity/icons/Home";
import { Box, Card, Flex, Heading, Stack, Text } from "@sanity/ui";
import { useCurrentUser, useWorkspace } from "sanity";

/** A welcome for now; what else belongs here is still to be decided. */
export function HomeTool() {
  const firstName = useCurrentUser()?.name?.split(" ")[0];
  const { title } = useWorkspace();

  return (
    <Box padding={[4, 5]}>
      <Flex align="center" gap={3}>
        <Card tone="positive" radius={3} padding={3}>
          <Text size={3}>
            <HomeIcon />
          </Text>
        </Card>
        <Stack gap={3}>
          <Heading as="h1" size={2}>
            {firstName ? `Welcome, ${firstName}` : "Welcome"}
          </Heading>
          <Text muted>This is where you look after the {title} website.</Text>
        </Stack>
      </Flex>
    </Box>
  );
}
