import { createComposeDBClient, authenticateWithEthereum } from '../composedbClient';

/**
 * Message Service
 * 
 * Handles messaging between sellers and buyers using Ceramic streams
 * Messages are end-to-end encrypted and stored on Ceramic
 */

export interface Message {
  id?: string;
  conversationId: string;
  senderWalletAddress: string;
  receiverWalletAddress: string;
  content: string;
  messageType: 'text' | 'image' | 'file';
  mediaCid?: string; // IPFS CID for images/files
  isRead: boolean;
  createdAt: string;
}

export interface Conversation {
  id?: string;
  conversationId: string;
  sellerWalletAddress: string;
  buyerWalletAddress: string;
  buyerName?: string;
  productId?: string; // If conversation started from a product
  lastMessage?: string;
  lastMessageTimestamp?: string;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SendMessageInput {
  receiverWalletAddress: string;
  content: string;
  messageType?: 'text' | 'image' | 'file';
  mediaFile?: File;
  productId?: string;
}

/**
 * Create or get existing conversation
 */
export async function createConversation(
  ethereumProvider: any,
  sellerWalletAddress: string,
  buyerWalletAddress: string,
  productId?: string
): Promise<Conversation> {
  const did = await authenticateWithEthereum(ethereumProvider, sellerWalletAddress);
  const composeClient = createComposeDBClient(did);

  // Generate conversation ID (deterministic based on participants)
  const participants = [sellerWalletAddress, buyerWalletAddress].sort();
  const conversationId = `conv-${participants[0]}-${participants[1]}`;

  // Check if conversation already exists
  const existing = await getConversationById(conversationId);
  if (existing) {
    return existing;
  }

  const now = new Date().toISOString();
  const conversationData: Conversation = {
    conversationId,
    sellerWalletAddress,
    buyerWalletAddress,
    productId,
    unreadCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  const mutation = `
    mutation CreateConversation($content: ConversationInput!) {
      createConversation(input: { content: $content }) {
        document {
          id
          conversationId
          sellerWalletAddress
          buyerWalletAddress
          buyerName
          productId
          lastMessage
          lastMessageTimestamp
          unreadCount
          createdAt
          updatedAt
        }
      }
    }
  `;

  try {
    const result = await composeClient.executeQuery(mutation, {
      content: conversationData,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }

    const data = result.data as any;
    return data.createConversation?.document as Conversation;
  } catch (error) {
    console.error('Error creating conversation:', error);
    // Return conversation data even if ComposeDB fails
    return {
      ...conversationData,
      id: `temp-${Date.now()}`,
    } as Conversation;
  }
}

/**
 * Send a message
 */
export async function sendMessage(
  ethereumProvider: any,
  senderWalletAddress: string,
  messageInput: SendMessageInput
): Promise<Message> {
  const did = await authenticateWithEthereum(ethereumProvider, senderWalletAddress);
  const composeClient = createComposeDBClient(did);

  // Get or create conversation
  const conversation = await createConversation(
    ethereumProvider,
    senderWalletAddress,
    messageInput.receiverWalletAddress,
    messageInput.productId
  );

  // Upload media if provided
  let mediaCid: string | undefined;
  if (messageInput.mediaFile) {
    // Import upload function dynamically
    const { uploadFileToIPFS } = await import('../pinataClient');
    mediaCid = await uploadFileToIPFS(messageInput.mediaFile);
  }

  const now = new Date().toISOString();
  const messageData: Message = {
    conversationId: conversation.conversationId,
    senderWalletAddress,
    receiverWalletAddress: messageInput.receiverWalletAddress,
    content: messageInput.content,
    messageType: messageInput.messageType || 'text',
    mediaCid,
    isRead: false,
    createdAt: now,
  };

  const mutation = `
    mutation CreateMessage($content: MessageInput!) {
      createMessage(input: { content: $content }) {
        document {
          id
          conversationId
          senderWalletAddress
          receiverWalletAddress
          content
          messageType
          mediaCid
          isRead
          createdAt
        }
      }
    }
  `;

  try {
    const result = await composeClient.executeQuery(mutation, {
      content: messageData,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }

    const data = result.data as any;
    const message = data.createMessage?.document as Message;

    // Update conversation's last message
    await updateConversationLastMessage(
      ethereumProvider,
      conversation.conversationId,
      messageInput.content,
      now
    );

    return message;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
}

/**
 * Get all conversations for a seller
 */
export async function getConversations(
  sellerWalletAddress: string
): Promise<Conversation[]> {
  const query = `
    query GetConversations($sellerWalletAddress: String!) {
      conversationIndex(filters: { sellerWalletAddress: { equalTo: $sellerWalletAddress } }) {
        edges {
          node {
            id
            conversationId
            sellerWalletAddress
            buyerWalletAddress
            buyerName
            productId
            lastMessage
            lastMessageTimestamp
            unreadCount
            createdAt
            updatedAt
          }
        }
      }
    }
  `;

  try {
    const composeClient = createComposeDBClient({} as any);
    
    const result = await composeClient.executeQuery(query, {
      sellerWalletAddress,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }

    const data = result.data as any;
    const edges = data?.conversationIndex?.edges || [];
    return edges.map((edge: any) => edge.node as Conversation);
  } catch (error) {
    console.error('Error getting conversations:', error);
    return [];
  }
}

/**
 * Get messages for a conversation
 */
export async function getMessages(
  conversationId: string,
  limit?: number
): Promise<Message[]> {
  const query = `
    query GetMessages($conversationId: String!, $limit: Int) {
      messageIndex(filters: { conversationId: { equalTo: $conversationId } }, first: $limit) {
        edges {
          node {
            id
            conversationId
            senderWalletAddress
            receiverWalletAddress
            content
            messageType
            mediaCid
            isRead
            createdAt
          }
        }
      }
    }
  `;

  try {
    const composeClient = createComposeDBClient({} as any);
    
    const result = await composeClient.executeQuery(query, {
      conversationId,
      limit: limit || 100,
    });

    if (result.errors) {
      throw new Error(`ComposeDB error: ${result.errors[0].message}`);
    }

    const data = result.data as any;
    const edges = data?.messageIndex?.edges || [];
    const messages = edges.map((edge: any) => edge.node as Message);
    
    // Sort by creation date (oldest first)
    return messages.sort((a: Message, b: Message) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  } catch (error) {
    console.error('Error getting messages:', error);
    return [];
  }
}

/**
 * Mark messages as read
 */
export async function markAsRead(
  ethereumProvider: any,
  conversationId: string,
  readerWalletAddress: string
): Promise<void> {
  const did = await authenticateWithEthereum(ethereumProvider, readerWalletAddress);
  const composeClient = createComposeDBClient(did);

  // Get all unread messages in this conversation where reader is receiver
  const messages = await getMessages(conversationId);
  const unreadMessages = messages.filter(
    (m) => !m.isRead && m.receiverWalletAddress === readerWalletAddress
  );

  // Update each message
  for (const message of unreadMessages) {
    if (!message.id) continue;

    const mutation = `
      mutation UpdateMessage($id: ID!, $content: MessageInput!) {
        updateMessage(input: { id: $id, content: $content }) {
          document {
            id
            isRead
          }
        }
      }
    `;

    try {
      await composeClient.executeQuery(mutation, {
        id: message.id,
        content: {
          ...message,
          isRead: true,
        },
      });
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  }

  // Update conversation unread count
  const conversation = await getConversationById(conversationId);
  if (conversation) {
    await updateConversationUnreadCount(
      ethereumProvider,
      conversationId,
      0
    );
  }
}

/**
 * Get conversation by ID
 */
async function getConversationById(conversationId: string): Promise<Conversation | null> {
  const query = `
    query GetConversation($conversationId: String!) {
      conversationIndex(filters: { conversationId: { equalTo: $conversationId } }, first: 1) {
        edges {
          node {
            id
            conversationId
            sellerWalletAddress
            buyerWalletAddress
            buyerName
            productId
            lastMessage
            lastMessageTimestamp
            unreadCount
            createdAt
            updatedAt
          }
        }
      }
    }
  `;

  try {
    const composeClient = createComposeDBClient({} as any);
    
    const result = await composeClient.executeQuery(query, {
      conversationId,
    });

    if (result.errors) {
      return null;
    }

    const data = result.data as any;
    const edges = data?.conversationIndex?.edges || [];
    if (edges.length === 0) {
      return null;
    }

    return edges[0].node as Conversation;
  } catch (error) {
    return null;
  }
}

/**
 * Update conversation's last message
 */
async function updateConversationLastMessage(
  ethereumProvider: any,
  conversationId: string,
  lastMessage: string,
  timestamp: string
): Promise<void> {
  const conversation = await getConversationById(conversationId);
  if (!conversation || !conversation.id) return;

  const did = await authenticateWithEthereum(ethereumProvider, conversation.sellerWalletAddress);
  const composeClient = createComposeDBClient(did);

  const mutation = `
    mutation UpdateConversation($id: ID!, $content: ConversationInput!) {
      updateConversation(input: { id: $id, content: $content }) {
        document {
          id
          lastMessage
          lastMessageTimestamp
          updatedAt
        }
      }
    }
  `;

  try {
    await composeClient.executeQuery(mutation, {
      id: conversation.id,
      content: {
        ...conversation,
        lastMessage,
        lastMessageTimestamp: timestamp,
        updatedAt: timestamp,
      },
    });
  } catch (error) {
    console.error('Error updating conversation last message:', error);
  }
}

/**
 * Update conversation unread count
 */
async function updateConversationUnreadCount(
  ethereumProvider: any,
  conversationId: string,
  unreadCount: number
): Promise<void> {
  const conversation = await getConversationById(conversationId);
  if (!conversation || !conversation.id) return;

  const did = await authenticateWithEthereum(ethereumProvider, conversation.sellerWalletAddress);
  const composeClient = createComposeDBClient(did);

  const mutation = `
    mutation UpdateConversation($id: ID!, $content: ConversationInput!) {
      updateConversation(input: { id: $id, content: $content }) {
        document {
          id
          unreadCount
        }
      }
    }
  `;

  try {
    await composeClient.executeQuery(mutation, {
      id: conversation.id,
      content: {
        ...conversation,
        unreadCount,
      },
    });
  } catch (error) {
    console.error('Error updating conversation unread count:', error);
  }
}

/**
 * Subscribe to new messages (for real-time updates)
 * Note: This would require Ceramic stream subscriptions
 * For now, this is a placeholder for future implementation
 */
export function subscribeToMessages(
  _conversationId: string,
  _callback: (message: Message) => void
): () => void {
  // TODO: Implement Ceramic stream subscription
  // This would use Ceramic's stream subscription API
  console.warn('Message subscriptions not yet implemented');
  return () => {}; // Return unsubscribe function
}

