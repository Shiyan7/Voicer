import { gql } from '@urql/solid';

export const CHAT_RETRY_MUTATION = gql`
  mutation ChatRetry($threadId: ID!) {
    chatRetry(threadId: $threadId)
  }
`;
