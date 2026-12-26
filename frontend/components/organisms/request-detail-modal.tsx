'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Calendar, Loader2, MapPin, MessageSquare, Send } from 'lucide-react';
import { Badge, Button, Input } from '@/components/atoms';
import {
  AlertBanner,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  FormField,
  QuoteItemCard,
} from '@/components/molecules';
import {
  acceptQuote,
  ApiClientError,
  createQuote,
  fetchServiceRequestById,
  getStoredAuthUserId,
} from '@/lib/api';
import { formatAedCurrency, formatRequestDate } from '@/lib/utils';
import { ServiceRequest, ServiceRequestDetail } from '@/types/request';

interface RequestDetailModalProps {
  request: ServiceRequest | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isProviderMode?: boolean;
  onQuoteUpdated?: () => void;
}

/**
 * Organism: Displays a service request's full details, incoming quotations, and provider quote submission.
 */
export function RequestDetailModal({
  request,
  open,
  onOpenChange,
  isProviderMode = false,
  onQuoteUpdated,
}: RequestDetailModalProps) {
  const [detail, setDetail] = useState<ServiceRequestDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [acceptingQuoteId, setAcceptingQuoteId] = useState<string | null>(null);

  const [quoteAmount, setQuoteAmount] = useState('');
  const [quoteDescription, setQuoteDescription] = useState('');
  const [quoteSuccess, setQuoteSuccess] = useState<string | null>(null);
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [currentUserId] = useState<string | null>(() => getStoredAuthUserId());

  const loadDetail = useCallback(async (requestId: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await fetchServiceRequestById(requestId);
      setDetail(data);
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Failed to load quotation details.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && request?.id) {
      void loadDetail(request.id);
    } else if (!open) {
      setDetail(null);
      setErrorMessage(null);
      setQuoteAmount('');
      setQuoteDescription('');
      setQuoteSuccess(null);
    }
  }, [open, request?.id, loadDetail]);

  const handleAcceptQuote = async (quoteId: string) => {
    setAcceptingQuoteId(quoteId);
    setErrorMessage(null);
    try {
      const updated = await acceptQuote(quoteId);
      setDetail((prev) =>
        prev
          ? {
              ...prev,
              quotes: prev.quotes.map((q) =>
                q.id === updated.id ? { ...q, status: updated.status } : q,
              ),
            }
          : prev,
      );
      onQuoteUpdated?.();
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Failed to accept quotation.');
      }
    } finally {
      setAcceptingQuoteId(null);
    }
  };

  const handleSubmitQuote = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!request?.id) {
      return;
    }
    setErrorMessage(null);
    setQuoteSuccess(null);

    const numericAmount = Number(quoteAmount);
    if (!quoteAmount.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMessage('Please enter a valid quotation amount greater than 0 AED.');
      return;
    }

    setIsSubmittingQuote(true);
    try {
      const created = await createQuote({
        requestId: request.id,
        amount: numericAmount,
        description: quoteDescription.trim() || undefined,
      });

      setDetail((prev) =>
        prev
          ? {
              ...prev,
              quotesCount: (prev.quotesCount ?? prev.quotes.length) + 1,
              quotes: [created, ...prev.quotes],
            }
          : prev,
      );
      setQuoteAmount('');
      setQuoteDescription('');
      setQuoteSuccess('Your quotation was submitted to the needer.');
      onQuoteUpdated?.();
    } catch (error) {
      if (error instanceof ApiClientError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Failed to submit quotation.');
      }
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  const activeRequest = detail ?? request;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[620px]">
        {activeRequest && (
          <>
            <DialogHeader className="space-y-2 pr-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{activeRequest.category}</Badge>
                <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatRequestDate(activeRequest.createdAt)}
                </span>
              </div>
              <DialogTitle className="text-xl font-bold leading-snug text-[#17212B]">
                {activeRequest.title}
              </DialogTitle>
              <DialogDescription className="sr-only">
                Service request summary and received quotations
              </DialogDescription>
            </DialogHeader>

            {/* Request Summary Grid */}
            <div className="grid grid-cols-1 gap-3 rounded-md border border-[#E5E7EB] bg-[#F8FAF9] p-4 sm:grid-cols-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                  Estimated Budget
                </p>
                <p className="mt-0.5 text-base font-bold text-[#17212B]">
                  {formatAedCurrency(activeRequest.budget)}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                  Location
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-[#17212B]">
                  <MapPin className="h-4 w-4 text-[#046D31]" />
                  <span>{activeRequest.city}</span>
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#64748B]">
                  Quotations
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold text-[#046D31]">
                  <MessageSquare className="h-4 w-4" />
                  <span>
                    {detail ? detail.quotes.length : activeRequest.quotesCount}{' '}
                    Received
                  </span>
                </p>
              </div>
            </div>

            {errorMessage && (
              <AlertBanner
                variant="error"
                message={errorMessage}
                onRetry={
                  request?.id ? () => void loadDetail(request.id) : undefined
                }
              />
            )}

            {quoteSuccess && (
              <AlertBanner
                variant="success"
                message={quoteSuccess}
                onDismiss={() => setQuoteSuccess(null)}
              />
            )}

            {/* Service Provider Quote Submission Form */}
            {isProviderMode && (
              <form
                onSubmit={handleSubmitQuote}
                className="space-y-3 rounded-md border border-[#BFE7CA] bg-[#EEF9F0]/60 p-4"
              >
                <h4 className="text-sm font-semibold text-[#046D31]">
                  Submit Your Quotation
                </h4>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField
                    htmlFor="provider-quote-amount"
                    label="Quoted Amount (AED)"
                    required
                  >
                    <Input
                      id="provider-quote-amount"
                      type="number"
                      min="1"
                      step="any"
                      placeholder="e.g., 4500"
                      value={quoteAmount}
                      onChange={(e) => setQuoteAmount(e.target.value)}
                      disabled={isSubmittingQuote}
                    />
                  </FormField>

                  <FormField
                    htmlFor="provider-quote-notes"
                    label="Proposal Notes"
                  >
                    <Input
                      id="provider-quote-notes"
                      type="text"
                      placeholder="Timeline, deliverables, SLA..."
                      value={quoteDescription}
                      onChange={(e) => setQuoteDescription(e.target.value)}
                      disabled={isSubmittingQuote}
                    />
                  </FormField>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" size="sm" disabled={isSubmittingQuote}>
                    {isSubmittingQuote ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" />
                        <span>Submit Quotation</span>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            )}

            {/* Quotations Section */}
            <div className="space-y-3 pt-1">
              <h4 className="text-sm font-semibold uppercase tracking-wide text-[#64748B]">
                {isProviderMode
                  ? 'Submitted Quotations for This Need'
                  : 'Received Quotations'}
              </h4>

              {isLoading && (
                <div className="flex items-center justify-center gap-2 rounded-md border border-[#E5E7EB] bg-[#F8FAF9] py-10 text-sm text-[#64748B]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#046D31]" />
                  <span>Loading quotations...</span>
                </div>
              )}

              {!isLoading && !errorMessage && detail && detail.quotes.length === 0 && (
                <div className="rounded-md border border-[#D4EEDF] bg-[#EEF9F0]/60 px-4 py-8 text-center">
                  <MessageSquare className="mx-auto h-6 w-6 text-[#046D31]" />
                  <p className="mt-2 text-sm font-semibold text-[#17212B]">
                    No quotations received yet
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {isProviderMode
                      ? 'Be the first service provider to submit a quotation for this request.'
                      : 'Service providers in the UAE have not submitted quotes for this requirement yet.'}
                  </p>
                </div>
              )}

              {!isLoading && detail && detail.quotes.length > 0 && (
                <div className="space-y-3">
                  {detail.quotes.map((quote) => {
                    const canAccept =
                      !isProviderMode &&
                      (!activeRequest.userId ||
                        !currentUserId ||
                        activeRequest.userId === currentUserId);
                    return (
                      <QuoteItemCard
                        key={quote.id}
                        quote={quote}
                        isAccepting={acceptingQuoteId === quote.id}
                        onAccept={
                          canAccept
                            ? (quoteId) => void handleAcceptQuote(quoteId)
                            : undefined
                        }
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
