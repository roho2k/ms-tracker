import type { gmail_v1 } from "googleapis";

/**
 * Fetch all message IDs matching a Gmail query, handling pagination.
 */
export async function fetchAllMessageIds(
  gmail: gmail_v1.Gmail,
  query: string
): Promise<string[]> {
  const messageIds: string[] = [];
  let pageToken: string | undefined;

  do {
    const res = await gmail.users.messages.list({
      userId: "me",
      q: query,
      maxResults: 500,
      pageToken,
    });

    const messages = res.data.messages ?? [];
    for (const msg of messages) {
      if (msg.id) messageIds.push(msg.id);
    }

    pageToken = res.data.nextPageToken ?? undefined;
  } while (pageToken);

  return messageIds;
}

/**
 * Fetch full message details in batches.
 */
export async function fetchMessagesBatched(
  gmail: gmail_v1.Gmail,
  messageIds: string[],
  batchSize = 10,
  onBatch?: (messages: gmail_v1.Schema$Message[], batchIndex: number) => Promise<void>
): Promise<gmail_v1.Schema$Message[]> {
  const allMessages: gmail_v1.Schema$Message[] = [];

  for (let i = 0; i < messageIds.length; i += batchSize) {
    const batch = messageIds.slice(i, i + batchSize);

    const messages = await Promise.all(
      batch.map((id) =>
        gmail.users.messages.get({
          userId: "me",
          id,
          format: "full",
        }).then((res) => res.data)
      )
    );

    allMessages.push(...messages);

    if (onBatch) {
      await onBatch(messages, Math.floor(i / batchSize));
    }
  }

  return allMessages;
}
