import { useState } from 'react';
import { MessageCircle, HelpCircle, Home, Search, X, ChevronRight, ChevronDown, Mail, Phone } from 'lucide-react';
import afeIcon from '../assets/Afe Brand Assets/Afe Icon@4x.png';

const HelpWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'messages' | 'help'>('home');
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const helpTopics = [
    {
      id: 'contact',
      title: 'How do I contact Àfè?',
      content: 'You can contact us via email at support@afe.com or use the in-app chat. Our support team is available to help with any questions or issues.'
    },
    {
      id: 'shipping',
      title: 'Shipping and delivery',
      content: 'We offer shipping across Nigeria. Delivery times vary by location, typically 3-7 business days. You can track your order in your account dashboard.'
    },
    {
      id: 'returns',
      title: 'Returns and refunds',
      content: 'We accept returns within 14 days of delivery. Items must be in original condition. Refunds are processed within 5-7 business days.'
    },
    {
      id: 'account',
      title: 'Account management',
      content: 'You can update your account information, view order history, and manage your preferences in your account settings.'
    },
    {
      id: 'payments',
      title: 'Payment methods',
      content: 'We accept various payment methods including bank transfers, card payments, and cryptocurrency. All transactions are secure.'
    },
    {
      id: 'products',
      title: 'Product information',
      content: 'Each product includes detailed descriptions, images, and seller information. For audio products, you can preview before purchasing.'
    }
  ];

  const filteredTopics = helpTopics.filter(topic =>
    topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    topic.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Floating Help Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 bg-primary hover:bg-primary/90 text-white rounded-full p-3 shadow-lg transition-all duration-300 hover:scale-110 flex items-center justify-center"
          aria-label="Open help widget"
        >
          <img 
            src={afeIcon} 
            alt="Àfè Help" 
            className="h-6 w-6 object-contain"
          />
        </button>
      )}

      {/* Help Widget Sidebar */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 max-h-[600px] bg-white dark:bg-gray-900 rounded-lg shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <img 
                src={afeIcon} 
                alt="Àfè" 
                className="h-8 w-8 object-contain"
              />
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-700 border-2 border-white dark:border-gray-900"></div>
                <div className="w-8 h-8 rounded-full bg-gray-400 dark:bg-gray-600 border-2 border-white dark:border-gray-900"></div>
                <div className="w-8 h-8 rounded-full bg-gray-500 dark:bg-gray-500 border-2 border-white dark:border-gray-900"></div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
              aria-label="Close help widget"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto">
            {activeTab === 'home' && (
              <div className="p-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Hello there 👋, How can we help?
                </h2>
                
                {/* Search Bar */}
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search for help"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                {/* Help Topics */}
                <div className="space-y-2">
                  {filteredTopics.map((topic) => (
                    <div key={topic.id} className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                      <button
                        onClick={() => setExpandedTopic(expandedTopic === topic.id ? null : topic.id)}
                        className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      >
                        <span className="font-medium text-gray-900 dark:text-white text-sm">
                          {topic.title}
                        </span>
                        {expandedTopic === topic.id ? (
                          <ChevronDown className="h-4 w-4 text-gray-500" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-gray-500" />
                        )}
                      </button>
                      {expandedTopic === topic.id && (
                        <div className="p-3 pt-0 text-sm text-gray-600 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
                          {topic.content}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Team Support */}
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">The team can help if needed</p>
                  <div className="flex -space-x-2">
                    <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-700 border-2 border-white dark:border-gray-900"></div>
                    <div className="w-8 h-8 rounded-full bg-gray-400 dark:bg-gray-600 border-2 border-white dark:border-gray-900"></div>
                    <div className="w-8 h-8 rounded-full bg-gray-500 dark:bg-gray-500 border-2 border-white dark:border-gray-900"></div>
                  </div>
                </div>

                {/* What is Àfè */}
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">What is Àfè?</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Learn more about Àfè.</p>
                </div>
              </div>
            )}

            {activeTab === 'messages' && (
              <div className="p-4 flex flex-col items-center justify-center h-full min-h-[300px]">
                <MessageCircle className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
                <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No messages</p>
                <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4">
                  Messages from the team will be shown here
                </p>
                <button className="px-4 py-2 bg-gray-900 dark:bg-gray-800 text-white rounded-lg text-sm flex items-center gap-2 hover:bg-gray-800 dark:hover:bg-gray-700 transition-colors">
                  <Search className="h-4 w-4" />
                  Browse for help
                </button>
              </div>
            )}

            {activeTab === 'help' && (
              <div className="p-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Contact Support</h2>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <Mail className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Email</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">support@afe.com</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                    <Phone className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Phone</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">+234 XXX XXX XXXX</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2 text-sm">Frequently Asked Questions</h3>
                    <div className="space-y-2">
                      {helpTopics.slice(0, 3).map((topic) => (
                        <button
                          key={topic.id}
                          onClick={() => {
                            setActiveTab('home');
                            setExpandedTopic(topic.id);
                          }}
                          className="w-full text-left text-sm text-gray-600 dark:text-gray-400 hover:text-primary transition-colors"
                        >
                          {topic.title}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Navigation */}
          <div className="border-t border-gray-200 dark:border-gray-800 flex items-center justify-around p-2 bg-gray-50 dark:bg-gray-900">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'home'
                  ? 'text-primary bg-primary/10'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              <Home className="h-5 w-5" />
              <span className="text-xs">Home</span>
            </button>
            <button
              onClick={() => setActiveTab('messages')}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'messages'
                  ? 'text-primary bg-primary/10'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              <MessageCircle className="h-5 w-5" />
              <span className="text-xs">Messages</span>
            </button>
            <button
              onClick={() => setActiveTab('help')}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${
                activeTab === 'help'
                  ? 'text-primary bg-primary/10'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              <HelpCircle className="h-5 w-5" />
              <span className="text-xs">Help</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default HelpWidget;

