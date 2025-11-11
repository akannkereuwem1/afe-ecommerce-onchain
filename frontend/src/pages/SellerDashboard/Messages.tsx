import { useState, useEffect, useRef } from 'react';
import { useWallet } from '../../context/WalletContext';
import {
  getConversations,
  getMessages,
  sendMessage,
  markAsRead,
  type Conversation,
  type Message,
} from '../../lib/services/messageService';
import { getIPFSGatewayURL } from '../../lib/pinataClient';
import { format } from 'date-fns';
import { MessageSquare, Send, Search, User } from 'lucide-react';

const Messages = () => {
  const { address, isConnected, primaryWallet } = useWallet();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isConnected && address) {
      loadConversations();
    }
  }, [isConnected, address]);

  useEffect(() => {
    if (selectedConversation) {
      loadMessages();
      markConversationAsRead();
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadConversations = async () => {
    if (!address) return;
    
    setLoading(true);
    try {
      const convs = await getConversations(address);
      setConversations(convs);
      if (convs.length > 0 && !selectedConversation) {
        setSelectedConversation(convs[0]);
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async () => {
    if (!selectedConversation) return;
    
    try {
      const msgs = await getMessages(selectedConversation.conversationId);
      setMessages(msgs);
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const markConversationAsRead = async () => {
    if (!selectedConversation || !address || !primaryWallet?.connector) return;
    
    try {
      await markAsRead(
        primaryWallet.connector,
        selectedConversation.conversationId,
        address
      );
      await loadConversations();
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!messageText.trim() || !selectedConversation || !address || !primaryWallet?.connector) {
      return;
    }

    setSending(true);
    try {
      await sendMessage(primaryWallet.connector, address, {
        receiverWalletAddress: selectedConversation.buyerWalletAddress,
        content: messageText.trim(),
        messageType: 'text',
      });
      setMessageText('');
      await loadMessages();
      await loadConversations();
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredConversations = conversations.filter((conv) =>
    conv.buyerWalletAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.buyerName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isConnected || !address) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">
            Please connect your wallet to view messages.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 h-[calc(100vh-8rem)] flex flex-col">
      <h2 className="text-2xl font-bold mb-6 text-black dark:text-white">Messages</h2>

      <div className="flex-1 flex gap-6 min-h-0">
        {/* Conversations Sidebar */}
        <div className="w-80 bg-white dark:bg-gray-800 rounded-lg shadow flex flex-col">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary text-sm"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-4 text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400">Loading...</p>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-4 text-center">
                <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  No conversations found
                </p>
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <button
                  key={conv.conversationId}
                  onClick={() => setSelectedConversation(conv)}
                  className={`w-full p-4 text-left border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                    selectedConversation?.conversationId === conv.conversationId
                      ? 'bg-primary/10 dark:bg-primary/20'
                      : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-semibold text-black dark:text-white truncate">
                          {conv.buyerName ||
                            `${conv.buyerWalletAddress.slice(0, 6)}...${conv.buyerWalletAddress.slice(-4)}`}
                        </p>
                        {conv.unreadCount > 0 && (
                          <span className="bg-primary text-white text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                      {conv.lastMessage && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                          {conv.lastMessage}
                        </p>
                      )}
                      {conv.lastMessageTimestamp && (
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                          {format(new Date(conv.lastMessageTimestamp), 'MMM dd, HH:mm')}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 bg-white dark:bg-gray-800 rounded-lg shadow flex flex-col min-w-0">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-black dark:text-white">
                      {selectedConversation.buyerName ||
                        `${selectedConversation.buyerWalletAddress.slice(0, 6)}...${selectedConversation.buyerWalletAddress.slice(-4)}`}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                      {selectedConversation.buyerWalletAddress}
                    </p>
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      No messages yet. Start the conversation!
                    </p>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isSender = message.senderWalletAddress === address;
                    return (
                      <div
                        key={message.id}
                        className={`flex ${isSender ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[70%] rounded-lg p-3 ${
                            isSender
                              ? 'bg-primary text-white'
                              : 'bg-gray-100 dark:bg-gray-700 text-black dark:text-white'
                          }`}
                        >
                          {message.messageType === 'image' && message.mediaCid && (
                            <img
                              src={getIPFSGatewayURL(message.mediaCid)}
                              alt="Message attachment"
                              className="max-w-full rounded mb-2"
                            />
                          )}
                          <p className="text-sm whitespace-pre-wrap break-words">
                            {message.content}
                          </p>
                          <p
                            className={`text-xs mt-1 ${
                              isSender
                                ? 'text-white/70'
                                : 'text-gray-500 dark:text-gray-400'
                            }`}
                          >
                            {format(new Date(message.createdAt), 'HH:mm')}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-black dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    disabled={sending}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!messageText.trim() || sending}
                    className="bg-primary hover:bg-primary/90 disabled:bg-primary/50 text-white px-6 py-2 rounded-lg font-display font-semibold transition-colors flex items-center gap-2"
                  >
                    <Send className="h-5 w-5" />
                    Send
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  Select a conversation to start messaging
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;

