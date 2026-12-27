'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BriefcaseBusiness, Plus, RefreshCw } from 'lucide-react';
import { Button } from '@/components/atoms';
import { AlertBanner } from '@/components/molecules';
import {
  AcceptedQuotesList,
  CreateRequestModal,
  NavSection,
  RequestDetailModal,
  RequestsGrid,
  SidebarNav,
  StatsOverview,
} from '@/components/organisms';
import { DashboardTemplate } from '@/components/templates';
import {
  ApiClientError,
  clearStoredAuthSession,
  fetchAcceptedQuotes,
  fetchCurrentUser,
  fetchRequestStats,
  fetchServiceRequests,
  getStoredAuthToken,
} from '@/lib/api';
import {
  AcceptedQuoteItem,
  RequestsStats,
  ServiceRequest,
} from '@/types/request';

/**
 * Page Controller: Coordinates authentication, API state, and Dashboard vs Service Requests views.
 */
export function RequestsDashboard() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [authChecking, setAuthChecking] = useState<boolean>(true);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [acceptedQuotes, setAcceptedQuotes] = useState<AcceptedQuoteItem[]>([]);
  const [stats, setStats] = useState<RequestsStats>({
    totalRequests: 0,
    totalQuotations: 0,
    acceptedQuotations: 0,
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [isProviderMode, setIsProviderMode] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(
    null,
  );

  const loadDashboardData = useCallback(
    async (category: string, providerMode: boolean) => {
      setIsLoading(true);
      setErrorMessage(null);
      const role = providerMode ? 'provider' : 'buyer';

      try {
        const [requestsData, statsData, acceptedData] = await Promise.all([
          fetchServiceRequests(category, role),
          fetchRequestStats(role),
          fetchAcceptedQuotes(role),
        ]);
        setRequests(requestsData);
        setStats(statsData);
        setAcceptedQuotes(acceptedData);
      } catch (error) {
        if (error instanceof ApiClientError && error.statusCode === 401) {
          clearStoredAuthSession();
          router.replace('/login');
          return;
        }
        if (error instanceof ApiClientError) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage('Failed to load service requests from the server.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [router],
  );

  useEffect(() => {
    let cancelled = false;

    const verifyAuth = async () => {
      const token = getStoredAuthToken();
      if (!token) {
        router.replace('/login');
        return;
      }

      try {
        await fetchCurrentUser(token);
        if (!cancelled) {
          setIsAuthorized(true);
          setAuthChecking(false);
        }
      } catch {
        if (!cancelled) {
          clearStoredAuthSession();
          router.replace('/login');
        }
      }
    };

    void verifyAuth();
    return () => {
      cancelled = true;
    };
  }, [router]);

  useEffect(() => {
    document.documentElement.dataset.theme = isProviderMode
      ? 'provider'
      : 'buyer';
    return () => {
      document.documentElement.dataset.theme = 'buyer';
    };
  }, [isProviderMode]);

  useEffect(() => {
    if (!isAuthorized) {
      return;
    }
    void loadDashboardData(selectedCategory, isProviderMode);
  }, [isAuthorized, selectedCategory, isProviderMode, loadDashboardData]);

  useEffect(() => {
    if (!successMessage) {
      return;
    }
    const timer = window.setTimeout(() => {
      setSuccessMessage(null);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [successMessage]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && activeSection === 'dashboard') {
      setActiveSection('requests');
    }
  };

  const handleProviderModeChange = (enabled: boolean) => {
    setIsProviderMode(enabled);
    if (enabled && activeSection === 'dashboard') {
      setActiveSection('requests');
    }
  };

  const handleRequestCreated = (created: ServiceRequest) => {
    setSuccessMessage(
      `Service request "${created.title}" was published for ${created.city}.`,
    );

    if (
      selectedCategory !== 'All Categories' &&
      selectedCategory !== created.category
    ) {
      setSelectedCategory('All Categories');
    } else {
      void loadDashboardData(selectedCategory, isProviderMode);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleRequests = normalizedQuery
    ? requests.filter(
        (req) =>
          req.title.toLowerCase().includes(normalizedQuery) ||
          req.city.toLowerCase().includes(normalizedQuery) ||
          req.category.toLowerCase().includes(normalizedQuery),
      )
    : requests;

  const visibleAcceptedQuotes = normalizedQuery
    ? acceptedQuotes.filter(
        (quote) =>
          quote.request.title.toLowerCase().includes(normalizedQuery) ||
          quote.request.city.toLowerCase().includes(normalizedQuery) ||
          quote.request.category.toLowerCase().includes(normalizedQuery) ||
          (quote.description || '').toLowerCase().includes(normalizedQuery),
      )
    : acceptedQuotes;

  if (authChecking || !isAuthorized) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF9] px-4 text-[#17212B]">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-theme text-white shadow-sm">
          <BriefcaseBusiness className="h-6 w-6 animate-pulse" />
        </div>
        <p className="mt-4 text-sm font-medium text-[#64748B]">
          Verifying your session...
        </p>
      </div>
    );
  }

  const actionButtons = (
    <div className="flex items-center gap-2.5">
      <Button
        type="button"
        variant="outline"
        onClick={() => void loadDashboardData(selectedCategory, isProviderMode)}
        disabled={isLoading}
        className="h-9"
      >
        <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
        <span>Refresh</span>
      </Button>
      {!isProviderMode && (
        <Button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="h-9"
        >
          <Plus className="h-4 w-4" />
          <span>Add Request</span>
        </Button>
      )}
    </div>
  );

  return (
    <>
      <DashboardTemplate
        topActions={actionButtons}
        sidebar={
          <SidebarNav
            onAddRequestClick={() => setIsModalOpen(true)}
            onRefreshClick={() =>
              void loadDashboardData(selectedCategory, isProviderMode)
            }
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            activeSection={activeSection}
            onSectionChange={setActiveSection}
            isProviderMode={isProviderMode}
            onProviderModeChange={handleProviderModeChange}
            isLoading={isLoading}
          />
        }
      >
        {successMessage && (
          <div className="mb-6">
            <AlertBanner
              variant="success"
              message={successMessage}
              onDismiss={() => setSuccessMessage(null)}
            />
          </div>
        )}

        {/* Dashboard Statistics View */}
        {activeSection === 'dashboard' && (
          <section id="dashboard" className="space-y-6">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-5 sm:flex-row sm:items-end">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tight text-[#17212B]">
                  Dashboard Statistics
                </h2>
                <p className="text-sm text-[#64748B]">
                  Overview of submitted requests, incoming quotations, and
                  accepted quotes across the UAE.
                </p>
              </div>
              <div className="shrink-0 md:hidden">{actionButtons}</div>
            </div>

            <StatsOverview
              totalRequests={stats.totalRequests}
              totalQuotations={stats.totalQuotations}
              acceptedQuotations={stats.acceptedQuotations}
              isLoading={isLoading && requests.length === 0 && !errorMessage}
            />

            {errorMessage && (
              <AlertBanner
                variant="error"
                title="Unable to load dashboard statistics"
                message={errorMessage}
                onRetry={() =>
                  void loadDashboardData(selectedCategory, isProviderMode)
                }
              />
            )}
          </section>
        )}

        {/* Service Requests View */}
        {activeSection === 'requests' && (
          <section id="requests" className="space-y-5">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-5 sm:flex-row sm:items-end">
              <div className="max-w-2xl space-y-1.5">
                <h2 className="text-2xl font-bold tracking-tight text-[#17212B]">
                  {isProviderMode ? 'Needer Requests' : 'Service Requests'}
                </h2>
                <p className="text-sm leading-relaxed text-[#64748B]">
                  {isProviderMode
                    ? 'Browse requirements submitted by UAE businesses (needers), review existing quotations, and submit your quote.'
                    : 'Submit business requirements across the UAE, browse active requests by service category, and monitor incoming provider quotations.'}
                </p>
              </div>
              <div className="shrink-0 md:hidden">{actionButtons}</div>
            </div>

            <RequestsGrid
              requests={visibleRequests}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              isLoading={isLoading}
              errorMessage={errorMessage}
              onCategoryChange={setSelectedCategory}
              onClearSearch={() => setSearchQuery('')}
              onRetry={() =>
                void loadDashboardData(selectedCategory, isProviderMode)
              }
              onAddRequestClick={() => setIsModalOpen(true)}
              onSelectRequest={(req) => setSelectedRequest(req)}
            />
          </section>
        )}

        {/* Accepted Quotes View */}
        {activeSection === 'accepted-quotes' && (
          <section id="accepted-quotes" className="space-y-5">
            <div className="flex flex-col justify-between gap-4 border-b border-[#E5E7EB] pb-5 sm:flex-row sm:items-end">
              <div className="max-w-2xl space-y-1.5">
                <h2 className="text-2xl font-bold tracking-tight text-[#17212B]">
                  Accepted Quotes
                </h2>
                <p className="text-sm leading-relaxed text-[#64748B]">
                  Review approved vendor quotations and compare accepted
                  amounts against your target AED budgets.
                </p>
              </div>
              <div className="shrink-0 md:hidden">{actionButtons}</div>
            </div>

            <AcceptedQuotesList
              quotes={visibleAcceptedQuotes}
              searchQuery={searchQuery}
              isLoading={isLoading}
              errorMessage={errorMessage}
              onClearSearch={() => setSearchQuery('')}
              onRetry={() =>
                void loadDashboardData(selectedCategory, isProviderMode)
              }
              onBrowseRequests={() => setActiveSection('requests')}
            />
          </section>
        )}
      </DashboardTemplate>

      <CreateRequestModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onCreated={handleRequestCreated}
      />

      <RequestDetailModal
        request={selectedRequest}
        open={Boolean(selectedRequest)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedRequest(null);
          }
        }}
        isProviderMode={isProviderMode}
        onQuoteUpdated={() =>
          void loadDashboardData(selectedCategory, isProviderMode)
        }
      />
    </>
  );
}
