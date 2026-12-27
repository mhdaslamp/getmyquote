'use client';

import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageCircle,
  RefreshCw,
  Send,
} from 'lucide-react';
import { Badge, Button, Input } from '@/components/atoms';
import {
  AlertBanner,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/molecules';
import {
  ApiClientError,
  fetchQuoteMessages,
  getStoredAuthUserId,
  sendQuoteMessage,
} from '@/lib/api';
import { formatAedCurrency, formatRequestDate } from '@/lib/utils';
import { AcceptedQuoteItem, QuoteMessage } from '@/types/request';

interface AcceptedQuotesListProps {
  quotes: AcceptedQuoteItem[];
  searchQuery: string;
  isLoading: boolean;
  errorMessage: string | null;
  onClearSearch: () => void;
  onRetry: () => void;
  onBrowseRequests: () => void;
}

/**
 * Organism: Displays accepted B2B quotations with real persisted buyer-provider chat.
 */
export function AcceptedQuotesList({
  quotes,
  searchQuery,
  isLoading,
  errorMessage,
  onClearSearch,
  onRetry,
  onBrowseRequests,
}: AcceptedQuotesListProps) {
  const [activeChatQuote, setActiveChatQuote] =
    useState<AcceptedQuoteItem | null>(null);
  const [messages, setMessages] = useState<QuoteMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [draftMessage, setDraftMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [currentUserId] = useState<string | null>(() => getStoredAuthUserId());
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const loadMessages = useCallback(async (quoteId: string, silent = false) => {
    if (!silent) {
      setIsChatLoading(true);
    }
    setChatError(null);
    try {
      const data = await fetchQuoteMessages(quoteId);
      setMessages(data);
    } catch (error) {
      if (error instanceof ApiClientError) {
        setChatError(error.message);
      } else {
        setChatError('Failed to load chat messages.');
      }
    } finally {
      if (!silent) {
        setIsChatLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!activeChatQuote?.id) {
      setMessages([]);
      setChatError(null);
      return;
    }

    const quoteId = activeChatQuote.id;
    void loadMessages(quoteId);

    const interval = window.setInterval(() => {
      void loadMessages(quoteId, true);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [activeChatQuote?.id, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSendMessage = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!activeChatQuote) {
      return;
    }
    const content = draftMessage.trim();
    if (!content) {
      return;
    }

    setIsSending(true);
    setChatError(null);
    try {
      const created = await sendQuoteMessage(activeChatQuote.id, content);
      setMessages((prev) => [...prev, created]);
      setDraftMessage('');
    } catch (error) {
      if (error instanceof ApiClientError) {
        setChatError(error.message);
      } else {
        setChatError('Failed to send message.');
      }
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-5">
      {errorMessage && (
        <AlertBanner
          variant="error"
          title="Unable to load accepted quotations"
          message={errorMessage}
          onRetry={onRetry}
        />
      )}

      {isLoading && !errorMessage && (
        <div
          aria-busy="true"
          aria-label="Loading accepted quotations"
          className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-56 animate-pulse rounded-md border border-[#E5E7EB] bg-[#F8FAF9] p-5"
            >
              <div className="flex items-center justify-between">
                <div className="h-5 w-32 rounded-full bg-[#E5E7EB]" />
                <div className="h-5 w-20 rounded-full bg-[#E5E7EB]" />
              </div>
              <div className="mt-4 h-5 w-4/5 rounded bg-[#E5E7EB]" />
              <div className="mt-4 h-14 w-full rounded-md bg-[#E5E7EB]" />
              <div className="mt-4 h-10 w-full rounded bg-[#E5E7EB]" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && !errorMessage && quotes.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-md border border-theme-border-soft bg-theme-soft/60 px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-md border border-theme-border bg-white text-theme">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-[#17212B]">
            No accepted quotations found
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-[#64748B]">
            {searchQuery
              ? `No accepted quotes matched "${searchQuery}". Try another keyword or clear your search.`
              : 'Open any service request and accept a quotation to track approved deals here.'}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            {searchQuery && (
              <Button type="button" variant="outline" onClick={onClearSearch}>
                Clear Search
              </Button>
            )}
            <Button type="button" onClick={onBrowseRequests}>
              Browse Service Requests
            </Button>
          </div>
        </div>
      )}

      {!isLoading && !errorMessage && quotes.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quotes.map((quote) => (
            <Card
              key={quote.id}
              className="flex h-full flex-col justify-between border-theme-border/80"
            >
              <CardHeader className="space-y-3 pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge>{quote.request.category}</Badge>
                  <Badge variant="mint">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      Accepted
                    </span>
                  </Badge>
                </div>

                <CardTitle className="line-clamp-2 text-base font-semibold leading-snug text-[#17212B]">
                  {quote.request.title}
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 rounded-md border border-theme-border-soft bg-theme-soft/60 px-3.5 py-2.5">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-theme-hover">
                      Accepted Quote
                    </p>
                    <p className="mt-0.5 text-base font-bold text-[#17212B]">
                      {formatAedCurrency(quote.amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                      Target Budget
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#64748B]">
                      {formatAedCurrency(quote.request.budget)}
                    </p>
                  </div>
                </div>

                <p className="line-clamp-3 text-sm leading-relaxed text-[#64748B]">
                  {quote.description || 'No proposal notes provided.'}
                </p>

                <div className="flex items-center justify-between gap-3 border-t border-[#E5E7EB] pt-3">
                  <div className="flex flex-col gap-1 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1 font-medium text-[#17212B]">
                      <MapPin className="h-3.5 w-3.5 text-theme" />
                      {quote.request.city}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatRequestDate(quote.createdAt)}
                    </span>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setDraftMessage('');
                      setActiveChatQuote(quote);
                    }}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>Chat</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Persisted Chat Dialog */}
      <Dialog
        open={Boolean(activeChatQuote)}
        onOpenChange={(open) => {
          if (!open) {
            setActiveChatQuote(null);
            setDraftMessage('');
          }
        }}
      >
        <DialogContent className="sm:max-w-[500px]">
          {activeChatQuote && (
            <>
              <DialogHeader className="pr-8">
                <div className="flex items-center justify-between gap-2">
                  <DialogTitle className="text-lg font-bold text-[#17212B]">
                    Deal Chat
                  </DialogTitle>
                  <button
                    type="button"
                    onClick={() => void loadMessages(activeChatQuote.id)}
                    disabled={isChatLoading}
                    aria-label="Refresh chat messages"
                    className="rounded-md p-1.5 text-[#64748B] hover:bg-theme-soft hover:text-theme"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isChatLoading ? 'animate-spin' : ''}`}
                    />
                  </button>
                </div>
                <DialogDescription className="line-clamp-1">
                  {activeChatQuote.request.title} •{' '}
                  {formatAedCurrency(activeChatQuote.amount)}
                </DialogDescription>
              </DialogHeader>

              {chatError && (
                <AlertBanner
                  variant="error"
                  message={chatError}
                  onRetry={() => void loadMessages(activeChatQuote.id)}
                />
              )}

              <div className="mt-1 flex max-h-72 min-h-[12rem] flex-col gap-2.5 overflow-y-auto rounded-md border border-[#E5E7EB] bg-[#F8FAF9] p-3.5">
                {isChatLoading && (
                  <div className="my-auto flex items-center justify-center gap-2 text-sm text-[#64748B]">
                    <Loader2 className="h-4 w-4 animate-spin text-theme" />
                    <span>Loading messages...</span>
                  </div>
                )}

                {!isChatLoading && messages.length === 0 && !chatError && (
                  <p className="my-auto text-center text-xs text-[#64748B]">
                    No messages yet. Start the conversation below.
                  </p>
                )}

                {!isChatLoading &&
                  messages.map((msg) => {
                    const isMine =
                      currentUserId !== null && msg.senderId === currentUserId;
                    return (
                      <div
                        key={msg.id}
                        className={
                          isMine
                            ? 'ml-auto max-w-[85%] rounded-md bg-theme px-3 py-2 text-sm text-white'
                            : 'mr-auto max-w-[85%] rounded-md border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#17212B]'
                        }
                      >
                        <p>{msg.content}</p>
                        <span
                          className={
                            isMine
                              ? 'mt-1 block text-[10px] text-white/75'
                              : 'mt-1 block text-[10px] text-[#64748B]'
                          }
                        >
                          {isMine ? 'You' : msg.sender.name} •{' '}
                          {formatRequestDate(msg.createdAt)}
                        </span>
                      </div>
                    );
                  })}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="flex gap-2">
                <Input
                  type="text"
                  value={draftMessage}
                  onChange={(e) => setDraftMessage(e.target.value)}
                  placeholder="Write a message..."
                  aria-label="Message text"
                  disabled={isSending}
                />
                <Button
                  type="submit"
                  disabled={isSending || !draftMessage.trim()}
                >
                  {isSending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>Send</span>
                </Button>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
